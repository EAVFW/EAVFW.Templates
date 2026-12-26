using EAVFramework.Authentication.Passwordless;
using EAVFramework.Configuration;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace __EAVFW__.__MainApp__.Infrastructure
{
    public static class PasswordlessExtensions
    {
        public static AuthenticatedEAVFrameworkBuilder AddPasswordless(this AuthenticatedEAVFrameworkBuilder auth, string subject = "Sign in to __EAVFW__ __MainApp__", string senderAppSetting = "SENDGRID_REPLY_ADDRESS")
        {
            return auth.AddAuthenticationProvider<PasswordlessEasyAuthProvider, PasswordlessEasyAuthOptions, IConfiguration>((options, config) =>
            { 
                options.ResponseSuccessFullAsync = async (httpcontext) =>
                {
                    var webRootPath = httpcontext.RequestServices.GetRequiredService<IWebHostEnvironment>().WebRootPath;
                    await httpcontext.Response.SendFileAsync($"{webRootPath}/account/login/index.html");
                };
                options.Subject = subject;
                options.Sender = config.GetValue<string>(senderAppSetting, "no-reply@example.test");
                options.TemplateMailMessageContents = url => $"<html><div>Use the link below to sign in to __EAVFW__ __MainApp__.</div><br/><a href=\"{url}\">__EAVFW__ __MainApp__</a></html>";
                
            });
        }
    }
}
