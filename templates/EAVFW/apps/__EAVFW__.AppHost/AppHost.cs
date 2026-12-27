using EAVFramework;
using EAVFramework.Extensions.Aspire.Hosting;
using Microsoft.Extensions.Configuration;
using __EAVFW__.Models;
using Projects;

var builder = DistributedApplication.CreateBuilder(args);
#if (hasSecurityModel)

// The people you can sign in as on this machine. Add one in testusers.json, and start again.
var users = builder.ReadTestUsers();
#endif

var portal = builder
    .AddEAVFWApp<__EAVFW_____MainApp__>("__databaseName__-portal", "build-app",
        builder.Configuration.GetValue<string>("Aspire_LaunchProfile") ?? "http")
    .WithHotReload()
#if (useNpmLink)
    .WithNpmLink("__npmLinkPath__")
#endif
    .ForwardEnvironmentVariables<__EAVFW_____MainApp__>()
#if (isSqlServer)
    .WithSqlServerDB(configureSqlServer: sql => sql.WithDbGate(dbgate => dbgate.WithParentRelationship(sql)), upgradeOnStart: true)
#elseif (isPostgreSql)
    .WithPostgreSqlDB(schema: "__databaseSchema__")
#else
    .WithSqliteDB(schema: "__databaseSchema__")
#endif
#if (hasSecurityModel)
    .WithMailPit()
    .WithEAVModel<__EAVFW___Models, DynamicContext, Identity, Signin>(
        "__databaseName__-model",
        "__userEmail__",
        Guid.Parse("__userGuid__"),
        "__userName__")
    .WithTestUsers(users);
#else
    .WithMailPit();

// Without EAVFW.Extensions.SecurityModel there is no administrator to add, so the AppHost does not make the tables.
// Make them with the manifest tool, see README.md.
#if (isSqlServer)
portal.WithReference(portal.Resource.Annotations.OfType<SqlServerDatabaseAnnotation>().Single().Database, "ApplicationDB");
#else
portal.WithReference(portal.Resource.Annotations.OfType<EAVDatabaseAnnotation>().Single().Database, "ApplicationDB");
#endif
#endif
#if (isMicrosoft)

// Microsoft sign-in without an account: a Microsoft tenant on this machine, with the test users in it.
// On a server the app gets the same settings for a real tenant, see README.md.
if (builder.ExecutionContext.IsRunMode)
{
    const string clientId = "__clientGuid__";
    const string clientSecret = "only-for-this-machine";

    var tenant = builder
        .AddMicrosoftTenant("example.test", "__tenantGuid__", options =>
        {
            options.HostPort = 15101;
            options.AllowUnknownUsers = false;
        })
        .WithoutAgenticsBranding()
        .WithCompanyBranding(branding =>
        {
#if (!skipPortal)
            branding.Logo = "../__EAVFW__.__MainApp__/src/logo.svg";
#endif
            branding.SignInText = "Test users of __EAVFW__ __MainApp__. They are in testusers.json.";
        })
        .AddAppRegistration("__EAVFW__ __MainApp__", clientId, clientSecret);

    foreach (var user in users)
        tenant.AddUser(user.Email, user.Name, user.JobTitle, user.Roles);

    portal
        .WithEnvironment("EAVEasyAuth__MicrosoftEntraId__Authority", tenant.GetIssuer())
        .WithEnvironment("EAVEasyAuth__MicrosoftEntraId__ClientId", clientId)
        .WithEnvironment("EAVEasyAuth__MicrosoftEntraId__ClientSecret", clientSecret)
        .WaitFor(tenant);
}
#endif
#if (hasSecurityModel && !isMicrosoft)

// The link to sign in with comes in a mail, so the app starts after its mail server.
if (builder.ExecutionContext.IsRunMode)
    portal.WaitFor(builder.CreateResourceBuilder(builder.Resources.OfType<ContainerResource>().Single(r => r.Name == "mail-server")));
#endif

// Only on this machine. What the AppHost publishes runs in Production, and demands its settings.
if (builder.ExecutionContext.IsRunMode)
    portal
        .WithEnvironment("ASPNETCORE_ENVIRONMENT", "local")
        .WithEnvironment("DOTNET_ENVIRONMENT", "local");

builder.ArrangeDashboard(portal);

builder.Build().Run();
