using System.Buffers.Binary;
using DreamGrid.Api.Infrastructure.Storage;
using SkiaSharp;

namespace DreamGrid.Api.Infrastructure.Imaging;

public sealed class ImageProcessor
{
    public const int MaxImageDimension = 4096;

    public const long MaxPixelCount =
        (long)MaxImageDimension * MaxImageDimension;

    public const int ThumbnailDimension = 256;

    public ImageProcessingResult Process(
        string originalPath,
        string thumbnailPath,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        using var stream = File.OpenRead(originalPath);

        if (stream.Length == 0 ||
            stream.Length > AssetStorage.MaxFileSize)
        {
            throw new InvalidDataException(
                "Invalid image file size."
            );
        }

        RejectAnimatedContainer(stream, cancellationToken);

        using var codec = SKCodec.Create(stream);

        if (codec is null)
        {
            throw new InvalidDataException(
                "Invalid image file."
            );
        }

        var contentType = GetContentType(
            codec.EncodedFormat
        );

        var width = codec.Info.Width;
        var height = codec.Info.Height;

        ValidateDimensions(width, height);

        if (codec.FrameCount > 1)
        {
            throw new InvalidDataException(
                "Animated images are not supported."
            );
        }

        if (codec.EncodedOrigin != SKEncodedOrigin.TopLeft)
        {
            throw new InvalidDataException(
                "Image orientation must be normalized."
            );
        }

        cancellationToken.ThrowIfCancellationRequested();

        var bitmapInfo = new SKImageInfo(
            width,
            height,
            SKColorType.Rgba8888,
            SKAlphaType.Premul
        );

        using var bitmap = new SKBitmap();

        if (!bitmap.TryAllocPixels(bitmapInfo))
        {
            throw new InvalidOperationException(
                "Unable to allocate image memory."
            );
        }

        var decodeResult = codec.GetPixels(
            bitmapInfo,
            bitmap.GetPixels()
        );

        if (decodeResult != SKCodecResult.Success)
        {
            throw new InvalidDataException(
                "Image could not be decoded."
            );
        }

        cancellationToken.ThrowIfCancellationRequested();

        GenerateThumbnail(bitmap, thumbnailPath);

        cancellationToken.ThrowIfCancellationRequested();

        return new ImageProcessingResult(
            contentType,
            width,
            height,
            new FileInfo(thumbnailPath).Length
        );
    }

    private static string GetContentType(
        SKEncodedImageFormat format)
    {
        return format switch
        {
            SKEncodedImageFormat.Png => "image/png",
            SKEncodedImageFormat.Jpeg => "image/jpeg",
            SKEncodedImageFormat.Webp => "image/webp",

            _ => throw new InvalidDataException(
                "Only PNG, JPEG and WebP are supported."
            )
        };
    }

    private static void ValidateDimensions(
        int width,
        int height)
    {
        if (width <= 0 ||
            height <= 0 ||
            width > MaxImageDimension ||
            height > MaxImageDimension ||
            (long)width * height > MaxPixelCount)
        {
            throw new InvalidDataException(
                "Invalid or excessive image dimensions."
            );
        }
    }

    private static void GenerateThumbnail(
        SKBitmap bitmap,
        string thumbnailPath)
    {
        var scale = Math.Min(
            1.0,
            (double)ThumbnailDimension /
            Math.Max(bitmap.Width, bitmap.Height)
        );

        var width = Math.Max(
            1,
            (int)Math.Round(bitmap.Width * scale)
        );

        var height = Math.Max(
            1,
            (int)Math.Round(bitmap.Height * scale)
        );

        if (width == bitmap.Width &&
            height == bitmap.Height)
        {
            SaveThumbnail(bitmap, thumbnailPath);

            return;
        }

        using var thumbnail = bitmap.Resize(
            new SKSizeI(width, height),
            new SKSamplingOptions(SKFilterMode.Linear)
        );

        if (thumbnail is null)
        {
            throw new InvalidOperationException(
                "Thumbnail generation failed."
            );
        }

        SaveThumbnail(thumbnail, thumbnailPath);
    }

    private static void SaveThumbnail(
        SKBitmap bitmap,
        string path)
    {
        using var output = new FileStream(
            path,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None
        );

        if (!bitmap.Encode(
                output,
                SKEncodedImageFormat.Png,
                100))
        {
            throw new InvalidOperationException(
                "Thumbnail encoding failed."
            );
        }
    }

    private static void RejectAnimatedContainer(
        Stream stream,
        CancellationToken cancellationToken)
    {
        Span<byte> header = stackalloc byte[21];

        try
        {
            var bytesRead = stream.ReadAtLeast(
                header,
                header.Length,
                throwOnEndOfStream: false
            );

            ReadOnlySpan<byte> pngSignature =
                [137, 80, 78, 71, 13, 10, 26, 10];

            if (bytesRead >= 8 &&
                header[..8].SequenceEqual(pngSignature))
            {
                stream.Position = 8;

                RejectAnimatedPng(
                    stream,
                    cancellationToken
                );
            }
            else if (
                bytesRead >= 21 &&
                header[..4].SequenceEqual("RIFF"u8) &&
                header[8..12].SequenceEqual("WEBP"u8) &&
                header[12..16].SequenceEqual("VP8X"u8) &&
                (header[20] & 0x02) != 0)
            {
                throw new InvalidDataException(
                    "Animated WebP images are not supported."
                );
            }
        }
        finally
        {
            stream.Position = 0;
        }
    }

    private static void RejectAnimatedPng(
        Stream stream,
        CancellationToken cancellationToken)
    {
        Span<byte> chunkHeader = stackalloc byte[8];

        while (stream.Length - stream.Position >= 8)
        {
            cancellationToken.ThrowIfCancellationRequested();

            stream.ReadExactly(chunkHeader);

            var length = BinaryPrimitives
                .ReadUInt32BigEndian(chunkHeader[..4]);

            var type = chunkHeader[4..8];

            if (type.SequenceEqual("acTL"u8))
            {
                throw new InvalidDataException(
                    "Animated PNG images are not supported."
                );
            }

            if (type.SequenceEqual("IDAT"u8) ||
                type.SequenceEqual("IEND"u8))
            {
                return;
            }

            // Skip chunk data and its four-byte CRC.
            var bytesToSkip = (long)length + 4;

            if (bytesToSkip >
                stream.Length - stream.Position)
            {
                throw new InvalidDataException(
                    "Invalid PNG chunk."
                );
            }

            stream.Seek(
                bytesToSkip,
                SeekOrigin.Current
            );
        }
    }
}
