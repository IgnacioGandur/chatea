import brokenImage from "/images/broken-image.png";

export default function SafeImage({
    src,
    alt,
    className,
}: {
    src: string | undefined;
    alt: string;
    className?: string;
}) {
    return (
        <img
            className={className ?? " "}
            src={src ? src : brokenImage}
            alt={alt}
            onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = brokenImage;
            }}
        />
    );
}
