#pragma warning disable ASPIRERESOURCETRAITS001 // The order in the dashboard is a preview in Aspire 17.

/// <summary>
/// What the Aspire dashboard shows: the app first, links that say what they open, and no steps that are done.
/// </summary>
internal static class Dashboard
{
    public static void ArrangeDashboard(this IDistributedApplicationBuilder builder, IResourceBuilder<ProjectResource> portal)
    {
        var name = portal.Resource.Name;

        portal
            .WithDisplayOrder(100)
            .WithUrlForEndpoint("http", url => url.DisplayText = "Open the app");

        builder.Find<IResourceWithEndpoints>($"{name}-next-dev")
            ?.WithUrlForEndpoint("http", url => url.DisplayText = "Open the app with hot reload");

        // Links: "Test users" and "Read mail here".
        builder.Find<IResourceWithEndpoints>("microsoft-tenant")
            ?.WithDisplayOrder(90)
            .WithUrlForEndpoint("http", url => url.DisplayText = "Test users");
        builder.Find<IResourceWithEndpoints>("mail-server")
            ?.WithDisplayOrder(80)
            .WithUrlForEndpoint("smtp", url => url.DisplayLocation = UrlDisplayLocation.DetailsOnly);

        // Steps before the app starts. You see them while they run, and when they fail.
        builder.Find<IResource>($"{name}-npm-install")?.WithHiddenOnCompletion();
        builder.Find<IResource>($"{name}-eav-build")?.WithHiddenOnCompletion();

        // It is never started: the packages are there already.
        builder.Find<IResource>($"{name}-next-dev-installer")?.WithHidden();
    }

    private static IResourceBuilder<T>? Find<T>(this IDistributedApplicationBuilder builder, string name) where T : class, IResource =>
        builder.Resources.FirstOrDefault(resource => resource.Name == name) is T found ? builder.CreateResourceBuilder(found) : null;
}
