import Image from "next/image";

export default function CoverImage({
  cover,
  title,
}: {
  cover: string;
  title: string;
}) {
  return (
    <div className="flex items-center justify-center py-5 px-2">
      <Image
        width={1344}
        height={768}
        src={cover}
        alt={`Cover for ${title}`}
        className="rounded-lg max-h-100 object-cover object-center"
        sizes="(max-width: 768px) 100vw, 896px"
        priority
      />
    </div>
  );
}
