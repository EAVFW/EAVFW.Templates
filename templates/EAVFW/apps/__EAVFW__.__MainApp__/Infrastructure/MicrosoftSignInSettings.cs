using System;
using System.Collections.Generic;
using System.Linq;
using EAVFW.Extensions.EasyAuth.MicrosoftEntraId;
using Microsoft.Extensions.Configuration;

namespace __EAVFW__.__MainApp__.Infrastructure
{
    /// <summary>
    /// The settings that sign-in with Microsoft needs. On your own machine the AppHost sets them.
    /// </summary>
    public static class MicrosoftSignInSettings
    {
        /// <summary>
        /// Stops the app at the start when a setting is missing. Otherwise the first user would find out.
        /// </summary>
        public static void Demand(IConfiguration configuration)
        {
            var settings = configuration.GetSection(MicrosoftEntraIdEasyAuthOptions.SectionName);
            var missing = Missing(settings).Select(name => $"{settings.Path}:{name}".Replace(":", "__")).ToArray();

            if (missing.Length > 0)
                throw new InvalidOperationException(
                    "The app cannot start, because sign-in with Microsoft is not set up. " +
                    $"Set these environment variables: {string.Join(", ", missing)}. README.md says where to find the values.");
        }

        private static IEnumerable<string> Missing(IConfiguration settings)
        {
            bool IsEmpty(string name) => string.IsNullOrWhiteSpace(settings[name]);

            if (IsEmpty("ClientId")) yield return "ClientId";
            if (IsEmpty("ClientSecret")) yield return "ClientSecret";
            if (IsEmpty("TenantId") && IsEmpty("Authority")) yield return "TenantId";
        }
    }
}
