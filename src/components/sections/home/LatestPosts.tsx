/**
 * LatestPosts: the three newest published posts on the home page.
 * Renders nothing while no post is published, so the home page never
 * shows an empty block.
 */
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHead } from "@/components/layout/SectionHead";
import { PostList } from "@/components/blog/PostList";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getContent } from "@/lib/cms/content";
import { listPosts } from "@/lib/posts";

export async function LatestPosts() {
  const posts = (await listPosts()).slice(0, 3);
  const latestPosts = (await getContent()).blog.latestPosts;
  if (posts.length === 0) return null;

  return (
    <Section cmsEdit="home.latestPosts" surface="grey" id="blog">
      <Container>
        <Reveal>
          <SectionHead
            eyebrow={latestPosts.eyebrow}
            lines={latestPosts.headingLines}
            aside={
              <div>
                <Button href={latestPosts.cta.href} variant="outline">
                  {latestPosts.cta.label}
                </Button>
              </div>
            }
          />
        </Reveal>
        <Reveal>
          <PostList posts={posts} headingLevel="h3" />
        </Reveal>
      </Container>
    </Section>
  );
}
