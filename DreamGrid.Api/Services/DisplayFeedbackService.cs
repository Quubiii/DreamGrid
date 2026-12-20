using DreamGrid.Api.Contracts.Presentation;

namespace DreamGrid.Api.Services;

public sealed class DisplayFeedbackService
{
    private static readonly TimeSpan DisplayTimeout =
        TimeSpan.FromSeconds(12);

    private const int MaximumDisplays = 16;

    private readonly object _lock = new();

    private readonly Dictionary<Guid, DisplayFeedbackResponse>
        _displays = new();

    public bool Report(
        Guid displayId,
        long sequence,
        long revision,
        long? renderedRevision,
        string status,
        DisplayGeometry? geometry = null,
        int? calibrationDiameter = null)
    {
        lock (_lock)
        {
            var now = DateTimeOffset.UtcNow;

            RemoveExpired(now);

            if (_displays.TryGetValue(displayId, out var previous))
            {
                if (sequence <= previous.Sequence)
                {
                    return true;
                }
            }
            else if (_displays.Count >= MaximumDisplays)
            {
                return false;
            }

            _displays[displayId] = new DisplayFeedbackResponse(
                displayId,
                sequence,
                revision,
                renderedRevision,
                status,
                now,
                geometry,
                calibrationDiameter
            );

            return true;
        }
    }

    public IReadOnlyList<DisplayFeedbackResponse> GetDisplays()
    {
        lock (_lock)
        {
            RemoveExpired(DateTimeOffset.UtcNow);

            return _displays.Values
                .OrderBy(display => display.DisplayId)
                .ToArray();
        }
    }

    private void RemoveExpired(DateTimeOffset now)
    {
        var expiredIds = _displays.Values
            .Where(display =>
                now - display.LastSeenAt > DisplayTimeout)
            .Select(display => display.DisplayId)
            .ToArray();

        foreach (var id in expiredIds)
        {
            _displays.Remove(id);
        }
    }
}
