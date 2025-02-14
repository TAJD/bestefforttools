import Link from 'next/link';
import { getAllPosts } from '@/lib/blogApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function BlogList() {
  const allPosts = getAllPosts();
  const heroPost = allPosts[0];
  const morePosts = allPosts.slice(1);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">All Posts</h1>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl">{heroPost.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{heroPost.date}</p>
          <p className="text-sm text-muted-foreground">{heroPost.description}</p>
        </CardHeader>
        <CardContent>
          <p className="mb-4">{heroPost.excerpt}</p>
          <Link href={`/blog/${heroPost.slug}`}>
            <Button variant="default">Read more</Button>
          </Link>
        </CardContent>
      </Card>
      
      <div>
        <h2 className="text-xl font-semibold mb-4">More Posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {morePosts.map((post) => (
            <Card key={post.slug}>
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{post.date}</p>
                <p className="text-sm text-muted-foreground">{heroPost.description}</p>
              </CardHeader>
              <CardContent>
                <Link href={`/blog/${post.slug}`}>
                  <Button variant="link" size="sm">Read more</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
