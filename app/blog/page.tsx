import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import Link from 'next/link';
import { Card } from "../../components/ui/card";
import { PageTitle } from "../../components/ui/page-title";
import { Button } from "../../components/ui/button";

interface PostData {
  slug: string;
  title: string;
  excerpt?: string;
  date?: string;
  summary?: string;
}

async function getAllPosts(): Promise<PostData[]> {
  const postsDirectory = path.join(process.cwd(), 'posts');
  const filenames = fs.readdirSync(postsDirectory);
  const posts: PostData[] = filenames
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, '');
      const filePath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(fileContents);
      return {
        slug,
        title: data.title || slug,
        excerpt: data.excerpt || 'No excerpt available.',
        date: data.date || "1970-01-01",
        summary: data.summary || '',
      };
    });
  posts.sort((a, b) => new Date(b.date || "1970-01-01").getTime() - new Date(a.date || "1970-01-01").getTime());
  return posts;
}

export default async function BlogPage() {
  const posts = await getAllPosts();

  if (posts.length === 0) {
    return <div>No posts found.</div>;
  }

  const [heroPost, ...otherPosts] = posts;

  return (
    <div className="container mx-auto py-8 px-8 space-y-8">
      {/* Hero Blog Post */}
      <Card className="p-6">
        <PageTitle title={heroPost.title} />
        <p className="text-sm text-gray-500">
          {new Date(heroPost.date || "1970-01-01").toLocaleDateString("en-GB")}
        </p>
        <p>{heroPost.excerpt}</p>
        {heroPost.summary && (
          <p className="italic text-base">{heroPost.summary}</p>
        )}
        <Button asChild className="mt-4">
          <Link href={`/blog/${heroPost.slug}`} className="text-white">Read More</Link>
        </Button>
      </Card>
      {/* Grid of Other Blog Posts */}
      {otherPosts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {otherPosts.map((post) => (
            <Card key={post.slug} className="p-4">
              <h2 className="text-lg font-bold">{post.title}</h2>
              <p className="text-sm text-gray-500">
                {new Date(post.date || "1970-01-01").toLocaleDateString("en-GB")}
              </p>
              <p>{post.excerpt}</p>
              {post.summary && (
                <p className="italic text-base">{post.summary}</p>
              )}
              <Button asChild className="mt-4">
                <Link href={`/blog/${post.slug}`} className="text-white">Read More</Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
