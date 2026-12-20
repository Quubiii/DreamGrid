using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace DreamGrid.Api.Services;

public sealed class PresentationNotifier
{
    private readonly IHubContext<PresentationHub> _hub;
    private readonly ILogger<PresentationNotifier> _logger;

    public PresentationNotifier(
        IHubContext<PresentationHub> hub,
        ILogger<PresentationNotifier> logger)
    {
        _hub = hub;
        _logger = logger;
    }

    public async Task NotifyAsync(PresentationResponse state)
    {
        try
        {
            using var timeout = new CancellationTokenSource(
                TimeSpan.FromSeconds(3)
            );

            await _hub.Clients.All.SendAsync(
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
