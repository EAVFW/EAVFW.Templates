using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.Extensions.Logging;
using OpenTelemetry;
using OpenTelemetry.Metrics;
using OpenTelemetry.Trace;

namespace Microsoft.Extensions.Hosting;

public static class Extensions
{
    public static IHostBuilder AddServiceDefaults(this IHostBuilder builder)
    {
        builder.ConfigureOpenTelemetry();

        builder.AddDefaultHealthChecks();

        builder.ConfigureServices(services =>
        {
            services.AddServiceDiscovery();

            services.ConfigureHttpClientDefaults(http =>
            {
                // A call that changes something, like a POST, is not sent again by itself.
                http.AddStandardResilienceHandler(options => options.Retry.DisableForUnsafeHttpMethods());
                http.AddServiceDiscovery();
            });
        });

        return builder;
    }

    /// <summary>
    /// Logs, traces and metrics. They are sent only when OTEL_EXPORTER_OTLP_ENDPOINT is set, as the AppHost does.
    /// </summary>
    public static IHostBuilder ConfigureOpenTelemetry(this IHostBuilder builder)
    {
        return builder.ConfigureServices((context, services) =>
        {
            if (string.IsNullOrWhiteSpace(context.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"]))
            {
                return;
            }

            services.AddLogging(logging => logging.AddOpenTelemetry(options =>
            {
                options.IncludeFormattedMessage = true;
                options.IncludeScopes = true;
            }));

            services.AddOpenTelemetry()
                .WithMetrics(metrics =>
                {
                    metrics.AddAspNetCoreInstrumentation()
                        .AddHttpClientInstrumentation()
                        .AddRuntimeInstrumentation();
                })
                .WithTracing(tracing =>
                {
                    tracing.AddSource(context.HostingEnvironment.ApplicationName)
                        .AddAspNetCoreInstrumentation()
                        .AddHttpClientInstrumentation();
                })
                .UseOtlpExporter();
        });
    }

    public static IHostBuilder AddDefaultHealthChecks(this IHostBuilder builder)
    {
        return builder.ConfigureServices(services => services.AddHealthChecks()
            .AddCheck("self", () => HealthCheckResult.Healthy(), ["live"]));
    }

    /// <summary>
    /// Health checks for the tools on your own machine. A server uses /.well-known/live and /.well-known/ready.
    /// </summary>
    public static IEndpointRouteBuilder MapDefaultEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var environment = endpoints.ServiceProvider.GetRequiredService<IHostEnvironment>();

        if (!environment.IsDevelopment() && !environment.IsEnvironment("local"))
        {
            return endpoints;
        }

        endpoints.MapHealthChecks("/health").WithMetadata(new AllowAnonymousAttribute());

        endpoints.MapHealthChecks("/alive", new HealthCheckOptions
        {
            Predicate = r => r.Tags.Contains("live")
        }).WithMetadata(new AllowAnonymousAttribute());

        return endpoints;
    }
}
