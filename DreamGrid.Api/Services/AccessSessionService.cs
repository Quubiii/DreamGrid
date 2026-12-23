using System.Security.Cryptography;
using System.Text;

namespace DreamGrid.Api.Services;

public sealed record LocalAccessState(
    bool Authenticated,
    string? Username,
    string? Password
);

public sealed class AccessSessionService
{
    private readonly object _gate = new();

    private string _sessionId = NewSessionId();
    private string _username = NewUsername();
    private string _password = NewPassword();

    private bool _authenticated;

    private CancellationTokenSource _revocation = new();

    public LocalAccessState GetLocalState()
    {
        lock (_gate)
        {
            return new LocalAccessState(
                _authenticated,
                _authenticated ? null : _username,
                _authenticated ? null : _password
            );
        }
    }

    public string? TryLogin(
        string? username,
        string? password)
    {
        if (string.IsNullOrEmpty(username) ||
            string.IsNullOrEmpty(password) ||
            username.Length > 64 ||
            password.Length > 128)
        {
            return null;
        }

        lock (_gate)
        {
            if (_authenticated)
            {
                return null;
            }

            var validUsername = SecureEquals(
                username,
                _username
            );

            var validPassword = SecureEquals(
                password,
                _password
            );

            if (!validUsername || !validPassword)
            {
                return null;
            }

            _authenticated = true;

            // Credentials cannot be reused after login.

            _username = string.Empty;
            _password = string.Empty;

            return _sessionId;
        }
    }

    public bool IsCurrent(string? sessionId)
    {
        lock (_gate)
        {
            return _authenticated &&
                   sessionId is not null &&
                   string.Equals(
                       _sessionId,
                       sessionId,
                       StringComparison.Ordinal
                   );
        }
    }

    public string? GetActiveSessionId()
    {
        lock (_gate)
        {
            return _authenticated
                ? _sessionId
                : null;
        }
    }

    public bool TryGetRevocationToken(
        string? sessionId,
        out CancellationToken token)
    {
        lock (_gate)
        {
            if (!_authenticated ||
                sessionId is null ||
                !string.Equals(
                    _sessionId,
                    sessionId,
                    StringComparison.Ordinal))
            {
                token = default;

                return false;
            }

            token = _revocation.Token;

            return true;
        }
    }

    public bool End(string? sessionId)
    {
        return Rotate(sessionId, force: false);
    }

    public void Recover()
    {
        Rotate(null, force: true);
    }

    private bool Rotate(
        string? expectedSessionId,
        bool force)
    {
        CancellationTokenSource previous;

        lock (_gate)
        {
            if (!force &&
                (!_authenticated ||
                 !string.Equals(
                     _sessionId,
                     expectedSessionId,
                     StringComparison.Ordinal)))
            {
                return false;
            }

            previous = _revocation;

            _revocation = new CancellationTokenSource();

            _sessionId = NewSessionId();
            _username = NewUsername();
            _password = NewPassword();

            _authenticated = false;
        }

        // Abort administrative connections outside the lock.

        previous.Cancel();

        return true;
    }

    private static string NewSessionId()
    {
        return Convert.ToHexString(
            RandomNumberGenerator.GetBytes(32)
        );
    }

    private static string NewUsername()
    {
        return "GM-" + Convert.ToHexString(
            RandomNumberGenerator.GetBytes(3)
        );
    }

    private static string NewPassword()
    {
        var value = Convert.ToHexString(
            RandomNumberGenerator.GetBytes(8)
        );

        return $"{value[..4]}-{value[4..8]}-" +
               $"{value[8..12]}-{value[12..]}";
    }

    private static bool SecureEquals(
        string first,
        string second)
    {
        var firstHash = SHA256.HashData(
            Encoding.UTF8.GetBytes(first)
        );

        var secondHash = SHA256.HashData(
            Encoding.UTF8.GetBytes(second)
        );

        return CryptographicOperations.FixedTimeEquals(
            firstHash,
            secondHash
        );
    }
}
