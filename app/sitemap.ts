import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
        lastModified: new Date(),
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_URL}/workouts`,
        lastModified: new Date(),
        changeFrequency: "weekly",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_URL}/timer`,
        lastModified: new Date(),
        changeFrequency: "weekly",
      },
    ];
  }