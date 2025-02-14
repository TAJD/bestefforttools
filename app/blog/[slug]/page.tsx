import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Params = { params: { slug: string } };

export default async function BlogPost(props: Params) {
  const { slug } = await props.params;
  const filePath = path.join(process.cwd(), 'posts', `${slug}.md`);
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContent);

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold">{data.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{data.date}</p>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-muted-foreground">{data.description}</p>
          <article className="prose">
            <ReactMarkdown
              components={{
                img: ({ node, ...props }) => <img className="rounded shadow-lg" {...props} />,
                h1: ({ node, ...props }) => <h1 className="text-3xl font-bold mb-4" {...props} />,
                h2: ({ node, ...props }) => <h2 className="text-2xl font-bold mb-3" {...props} />,
                h3: ({ node, ...props }) => <h3 className="text-xl font-semibold mb-2" {...props} />,
              }}
            >
              {content}
            </ReactMarkdown>
          </article>
        </CardContent>
      </Card>
    </div>
  );
}
