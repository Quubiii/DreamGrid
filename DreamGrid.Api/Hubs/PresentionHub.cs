using System.Security.Claims;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;
using Microsoft.AspNetCore.SignalR;

namespace DreamGrid.Api.Hubs;

public sealed class PresentationHub(
    AccessSessionService access) : Hub
{
    private static readonly object RevocationRegistration =
        new();

    public override async Task OnConnectedAsync()
    {
        var http = Context.GetHttpContext();

        if (http is not null &&
            DeviceAccess.IsLocalDisplay(http))
        {
            await Groups.AddToGroupAsync(
                Context.ConnectionId,
                DeviceAccess.DisplayGroup
            );

            await base.OnConnectedAsync();

            return;
        }

        var sessionId = Context.User?
            .FindFirst(
                ClaimTypes.NameIdentifier
            )?.Value;

        if (sessionId is null ||
            !access.TryGetRevocationToken(
                sessionId,
                out var token))
        {
            Context.Abort();

            return;
        }

        var caller = Context;

        var registration = token.Register(
            caller.Abort
        );

        Context.Items[RevocationRegistration] =
            registration;

        if (token.IsCancellationRequested)
        {
            registration.Dispose();

            Context.Abort();

            return;
        }

        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            DeviceAccess.GmGroup(sessionId),
            Context.ConnectionAborted
        );

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(
        Exception? exception)
    {
        if (Context.Items.TryGetValue(
                RevocationRegistration,
                out var value) &&
            value is CancellationTokenRegistration registration)
        {
            registration.Dispose();
        }

        await base.OnDisconnectedAsync(exception);
    }
}
