using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Infrastructure.Repositories;

namespace DreamGrid.Api.Services;

public sealed record CalibrationState(
    bool Active,
    int Diameter,
    CalibrationProfileResponse? Profile
);

public sealed class CalibrationService
{
    public const int MinDiameter = 10;
    public const int MaxDiameter = 400;
    public const int DefaultDiameter = 80;
    public const int MaxSpacing = 100;

    private readonly object _lock = new();

    private readonly CalibrationProfileRepository _repository;

    private readonly DisplayFeedbackService _feedback;

    private CalibrationState _state;

    public CalibrationService(
        CalibrationProfileRepository repository,
        DisplayFeedbackService feedback)
    {
        _repository = repository;
        _feedback = feedback;

        var profile = repository.Get();

        _state = new CalibrationState(
            false,
            profile?.Diameter ?? DefaultDiameter,
            profile
        );
    }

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
                _state = _state with
                {
                    Active = true,
                    Diameter =
                        _state.Profile?.Diameter ??
                        DefaultDiameter
                };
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
                Active = false,
                Diameter =
                    _state.Profile?.Diameter ??
                    DefaultDiameter
            };

            return _state;
        }
    }

    public CalibrationState? Confirm(
        int diameter,
        int spacing)
    {
        lock (_lock)
        {
            if (
                !_state.Active ||
                diameter != _state.Diameter ||
                spacing is < 0 or > MaxSpacing ||
                diameter + spacing > MaxDiameter
            )
            {
                return null;
            }

            var displays = _feedback.GetDisplays();

            if (displays.Count != 1)
            {
                return null;
            }

            var display = displays[0];

            if (
                display.Status != "Calibration" ||
                display.CalibrationDiameter != diameter ||
                display.Geometry is not { IsValid: true }
            )
            {
                return null;
            }

            var profile =
                new CalibrationProfileResponse(
                    diameter,
                    spacing,
                    display.Geometry,
                    DateTimeOffset.UtcNow
                );

            _repository.Save(profile);

            _state = new CalibrationState(
                false,
                diameter,
                profile
            );

            return _state;
        }
    }

    public CalibrationState? Reset()
    {
        lock (_lock)
        {
            if (_state.Active)
            {
                return null;
            }

            _repository.Reset();

            _state = new CalibrationState(
                false,
                DefaultDiameter,
                null
            );

            return _state;
        }
    }
}
