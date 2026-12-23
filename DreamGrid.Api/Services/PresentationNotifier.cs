using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Hubs;
using DreamGrid.Api.Security;
using Microsoft.AspNetCore.SignalR;

namespace DreamGrid.Api.Services;

public sealed class PresentationNotifier
{
    private readonly IHubContext<PresentationHub> _hub;

    private readonly ILogger<PresentationNotifier> _logger;

    private readonly AccessSessionService _access;

    public PresentationNotifier(
        IHubContext<PresentationHub> hub,
        ILogger<PresentationNotifier> logger,
        AccessSessionService access)
    {
        _hub = hub;
        _logger = logger;
        _access = access;
    }

    public async Task NotifyAsync(
        PresentationResponse state)
    {
        try
        {
            using var timeout =
                new CancellationTokenSource(
                    TimeSpan.FromSeconds(3)
                );

            var sessionId =
                _access.GetActiveSessionId();

            var groups = sessionId is not null
                ? new[]
                {
                    DeviceAccess.DisplayGroup,
                    DeviceAccess.GmGroup(sessionId)
                }
                : new[]
                {
                    DeviceAccess.DisplayGroup
                };

            await _hub.Clients
                .Groups(groups)
                .SendAsync(
                    "PresentationChanged",
                    state,
                    timeout.Token
                );
        }
        catch (Exception exception)
        {
            _logger.LogWarning(
                exception,
                "Unable to broadcast presentation revision {Revision}.",
                state.Revision
            );
        }
    }
}
