import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import { Card } from "../../../components/ui/card";
import { PageTitle } from "../../../components/ui/page-title";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const postsDirectory = path.join(process.cwd(), 'posts');
  const slugArray = Array.isArray(slug) ? slug : [slug];
  const filePath = path.join(postsDirectory, ...slugArray) + '.md';
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);
  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();
  
  return (
      <div className="blog-container mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <Card className="p-6">
        <PageTitle title={data.title} />
        <p className="text-sm text-gray-500 mb-4">{new Date(data.date || "1970-01-01").toLocaleDateString('en-GB')}</p>
        <p className="italic text-base mb-4">{data.summary}</p>
        <div className="prose" dangerouslySetInnerHTML={{ __html: contentHtml }} />
      </Card>
    </div>
  );
}
