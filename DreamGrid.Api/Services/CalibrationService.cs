namespace DreamGrid.Api.Services;

public sealed record CalibrationState(
    bool Active,
    int Diameter
);

public sealed class CalibrationService
{
    public const int MinDiameter = 10;
    public const int MaxDiameter = 400;
    public const int DefaultDiameter = 80;

    private readonly object _lock = new();

    private CalibrationState _state = new(
        false,
        DefaultDiameter
    );

    public CalibrationState GetState()
    {
        lock (_lock)
        {
            return _state;
        }
    }

    public CalibrationState Start()
    {
        lock (_lock)
        {
            if (!_state.Active)
            {
                _state = new CalibrationState(
                    true,
                    DefaultDiameter
                );
            }

            return _state;
        }
    }

    public CalibrationState? Adjust(int delta)
    {
        lock (_lock)
        {
            if (!_state.Active)
            {
                return null;
            }

            var diameter = Math.Clamp(
                _state.Diameter + delta,
                MinDiameter,
                MaxDiameter
            );

            _state = _state with
            {
                Diameter = diameter
            };

            return _state;
        }
    }

    public CalibrationState Stop()
    {
        lock (_lock)
        {
            _state = _state with
            {
                Active = false
            };

            return _state;
        }
    }
}
