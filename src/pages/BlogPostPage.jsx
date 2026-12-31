import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowGlyph } from '../components/Editorial';
import { Reveal } from '../components/ScrollReveal';
import { getBlogPostBySlug } from '../content/blogPosts';
import { getRelatedForWriting } from '../content/writing';
import RelatedLinks from '../components/RelatedLinks';
import { usePageTitle } from '../hooks/usePageTitle';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPostBySlug(slug);

  usePageTitle(post?.title);
  if (!post) return <Navigate to="/not-found" replace />;

  const href = `/blog/${post.slug}`;
  const { items: related, heading: relatedHeading } = getRelatedForWriting(href);

  return (
    <div className="fade-in">
      <Reveal as="section" className="page-hero" duration={900} aria-labelledby="post-title">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Index</Link>
            <span>/</span>
            <Link to="/notes">Notes</Link>
            <span>/</span>
            <span>{post.title}</span>
          </div>
          <h1
            className="display"
            id="post-title"
            style={{ margin: 0, fontSize: 'clamp(40px, 5.6vw, 84px)' }}
          >
            {post.title}
          </h1>
          <p className="body" style={{ marginTop: 20 }}>
            {post.date} · {post.readingTime}
          </p>
          <p className="lead" style={{ marginTop: 12, maxWidth: '60ch' }}>
            {post.deck}
          </p>
        </div>
      </Reveal>

      <article className="section blog-article">
        <div className="container">
          <div className="blog-article__body">
            <Reveal as="p" className="lead" delay={80} style={{ color: 'var(--ink)' }}>
              {post.intro}
            </Reveal>

            {post.sections.map((section, index) => (
              <Reveal
                as="section"
                key={section.heading}
                className="blog-article__section"
                delay={(index % 2) * 80}
                aria-labelledby={`post-section-${index}`}
              >
                <h2 id={`post-section-${index}`}>{section.heading}</h2>
                {section.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </Reveal>
            ))}

            <Reveal as="p" className="blog-article__closing">
              {post.closing}
            </Reveal>
          </div>
        </div>
      </article>

      {related.length ? (
        <Reveal as="section" className="section section--tight" aria-labelledby="related-title">
          <div className="container">
            <h2 className="h2" id="related-title" style={{ margin: '0 0 32px' }}>
              {relatedHeading}
            </h2>
            <RelatedLinks items={related} />
          </div>
        </Reveal>
      ) : null}

      <div className="section section--tight">
        <Reveal className="container blog-article__footer">
          <Link className="link-arrow" to="/notes">
            ← All notes
          </Link>
          <a className="link-arrow" href="mailto:codyjohnsontx@gmail.com">
            Discuss this note <ArrowGlyph />
          </a>
        </Reveal>
      </div>
    </div>
  );
}
