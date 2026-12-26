#if (hasSecurityModel && !isMicrosoft)
using System.Text.Json;
using System.Text.RegularExpressions;
#endif
using Aspire.Hosting;
using Aspire.Hosting.ApplicationModel;
using Aspire.Hosting.Testing;
#if (!skipPortal)
using Microsoft.Playwright;
using static Microsoft.Playwright.Assertions;
#endif
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace __EAVFW__.AppHost.Tests;

/// <summary>
/// Starts the whole app as <c>aspire start</c> does, and uses it in a browser.
/// It has the ports and the database of the app: run <c>aspire stop</c> first.
/// </summary>
[TestClass]
public class PortalLoginTests
{
    private const string Portal = "__databaseName__-portal";

    // The first run installs the npm packages and builds the portal.
    private static readonly TimeSpan StartTimeout = TimeSpan.FromMinutes(15);

    private static DistributedApplication _app = null!;

    [ClassInitialize]
    public static async Task StartTheApp(TestContext context)
    {
#if (!skipPortal)
        Assert.AreEqual(0, Microsoft.Playwright.Program.Main(["install", "chromium"]), "Playwright could not install its browser");

#endif
        // Test users are only added when the AppHost runs in Development.
        var appHost = await DistributedApplicationTestingBuilder.CreateAsync<Projects.__EAVFW___AppHost>(
            [], (_, settings) => settings.EnvironmentName = "Development");

        _app = await appHost.BuildAsync();
        await _app.StartAsync();

        // A resource that stopped does not come up again, so do not wait for it.
        await _app.ResourceNotifications
            .WaitForResourceHealthyAsync(Portal, WaitBehavior.StopOnResourceUnavailable)
            .WaitAsync(StartTimeout);
#if (hasSecurityModel && !isMicrosoft)
        await _app.ResourceNotifications
            .WaitForResourceHealthyAsync("mail-server", WaitBehavior.StopOnResourceUnavailable)
            .WaitAsync(StartTimeout);
#endif
    }

    [ClassCleanup(ClassCleanupBehavior.EndOfClass)]
    public static async Task StopTheApp()
    {
        if (_app is not null)
            await _app.DisposeAsync();
    }

    [TestMethod]
    public async Task The_app_is_healthy()
    {
        using var client = _app.CreateHttpClient(Portal, "http");
        using var response = await client.GetAsync("/health");

        Assert.IsTrue(response.IsSuccessStatusCode, $"/health answered {(int)response.StatusCode}");
    }
#if (hasSecurityModel && !skipPortal)

    [TestMethod]
    public async Task A_user_signs_in_and_saves_a_record()
    {
        var portal = _app.GetEndpoint(Portal, "http").ToString().TrimEnd('/');

        using var playwright = await Playwright.CreateAsync();
        await using var browser = await playwright.Chromium.LaunchAsync();
        var page = await browser.NewPageAsync(new() { ViewportSize = new() { Width = 1280, Height = 800 } });
        page.SetDefaultTimeout(60_000);

        await page.GotoAsync($"{portal}/account/login/");
#if (isMicrosoft)
        await page.GetByText("Sign in with Microsoft").ClickAsync();
        await page.Locator("[data-testid=sign-in-as][data-email='__userEmail__']").ClickAsync();
#else
        await page.GetByLabel("Email").FillAsync("__userEmail__");
        var asked = DateTimeOffset.UtcNow;
        await page.GetByRole(AriaRole.Button, new() { Name = "Send me a link" }).ClickAsync();
        await page.GotoAsync(await ReadSignInLinkAsync("__userEmail__", asked));
#endif
        await Expect(page.GetByText("__userEmail__")).ToBeVisibleAsync(new() { Timeout = 60_000 });
        await TakeScreenshotAsync(page, "1-signed-in.png");

        // A name can only be used once, so each run makes a new one.
        var name = $"Test {Guid.NewGuid():N}";
        await page.GotoAsync($"{portal}/entities/permission/new/");
        await page.GetByLabel("Name", new() { Exact = true }).FillAsync(name);
        await page.GetByRole(AriaRole.Button, new() { Name = "Save", Exact = true }).ClickAsync();
        await page.WaitForURLAsync(url => Guid.TryParse(new Uri(url).Segments[^1].Trim('/'), out _));

        // Read it again, to know that it is in the database.
        await page.ReloadAsync();
        await Expect(page.GetByLabel("Name", new() { Exact = true })).ToHaveValueAsync(name, new() { Timeout = 60_000 });
        await TakeScreenshotAsync(page, "2-saved.png");
    }

    private static async Task TakeScreenshotAsync(IPage page, string file)
    {
        var folder = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "screenshots"));
        await page.ScreenshotAsync(new() { Path = Path.Combine(folder, file) });
        Console.WriteLine($"Screenshot: {Path.Combine(folder, file)}");
    }
#endif
#if (hasSecurityModel && !skipPortal && !isMicrosoft)

    private static async Task<string> ReadSignInLinkAsync(string email, DateTimeOffset asked)
    {
        using var mail = _app.CreateHttpClient("mail-server", "http");
        var search = $"/api/v1/search?query={Uri.EscapeDataString($"to:{email}")}";

        for (var attempt = 0; attempt < 60; attempt++)
        {
            using var found = JsonDocument.Parse(await mail.GetStringAsync(search));
            // The mail server keeps its mails, so there may be older ones.
            var newest = found.RootElement.GetProperty("messages").EnumerateArray()
                .FirstOrDefault(m => m.GetProperty("Created").GetDateTimeOffset() > asked.AddSeconds(-5));

            if (newest.ValueKind == JsonValueKind.Object)
            {
                var id = newest.GetProperty("ID").GetString();
                using var message = JsonDocument.Parse(await mail.GetStringAsync($"/api/v1/message/{id}"));
                var link = Regex.Match(message.RootElement.GetProperty("HTML").GetString()!, "href=\"([^\"]*/passwordless/callback[^\"]*)\"");
                Assert.IsTrue(link.Success, "The mail has no link");
                return System.Net.WebUtility.HtmlDecode(link.Groups[1].Value);
            }

            await Task.Delay(TimeSpan.FromSeconds(1));
        }

        throw new AssertFailedException($"No mail came to {email}");
    }
#endif
}
