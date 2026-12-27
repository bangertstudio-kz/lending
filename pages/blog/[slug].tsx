import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/src/format';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '@/src/components/SeoHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { Faq } from '@/src/components/Faq';
import { BlogCard } from '@/src/components/Blog';
import { SITE_URL, metaDescription } from '@/src/seo';
import { getGeoNav, getPosts, getRedirect, REVALIDATE, type NavCountry, type Post } from '@/src/data/content';

// blocking: статья, добавленная в базу после сборки, отрисуется при первом заходе, без пересборки.
export const getStaticPaths: GetStaticPaths = async ({ locales = [] }) => ({
  paths: (await getPosts()).flatMap((p) => locales.map((locale) => ({ params: { slug: p.slug }, locale }))),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<{ post: Post; more: Post[]; geoNav: NavCountry[] }> = async ({ params, locale }) => {
  const posts = await getPosts(locale);
  const i = posts.findIndex((p) => p.slug === params?.slug);
  if (i < 0) {
    // Объединённая статья: постоянный редирект из таблицы redirects, как у кейсов.
    const destination = await getRedirect(`/blog/${params?.slug}`);
    if (!destination) return { notFound: true, revalidate: REVALIDATE };
    return { redirect: { destination: locale && locale !== 'ru' ? `/${locale}${destination}` : destination, permanent: true }, revalidate: REVALIDATE };
  }
  // Перелинковка: следующие 3 статьи по кругу, чтобы статья не была тупиком для читателя и краулера.
  const more = [1, 2, 3].map((k) => posts[(i + k) % posts.length]);
  return { props: { post: posts[i], more, geoNav: await getGeoNav(locale) }, revalidate: REVALIDATE };
};

/** Ссылки внутри строки: [текст](/путь) или [текст](https://…). */
const LINK = /\[([^\]]+)\]\(([^)]+)\)/;
const stripLinks = (line: string) => line.replace(new RegExp(LINK, 'g'), '$1');

function Inline({ line }: { line: string }) {
  // split с двумя группами даёт [текст, подпись, адрес, текст, …]
  return line.split(LINK).map((part, i, all) => {
    if (i % 3 === 2) return null;
    if (i % 3 === 0) return part;
    const href = all[i + 1];
    return (
      <Link
        key={i}
        href={href}
        {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
        className="text-white underline decoration-lime-fg underline-offset-4 hover:text-lime-fg"
      >
        {part}
      </Link>
    );
  });
}

/** Текст статьи: «## » — подзаголовок, подряд идущие «- » — список, «```» — код, остальное — абзацы. */
function ArticleBody({ body }: { body: string[] }) {
  const text = 'max-w-[880px] text-[18px] leading-8 font-medium tracking-[-0.02em] text-white/70 lg:text-[20px]';
  const blocks = body.reduce<(string | string[])[]>((acc, line) => {
    const last = acc[acc.length - 1];
    if (!line.startsWith('- ')) acc.push(line);
    else if (Array.isArray(last)) last.push(line.slice(2));
    else acc.push([line.slice(2)]);
    return acc;
  }, []);
  return blocks.map((block, i) =>
    Array.isArray(block) ? (
      <ul key={i} className={`${text} flex list-disc flex-col gap-2 pl-6 marker:text-lime-fg`}>
        {block.map((item) => (
          <li key={item}>
            <Inline line={item} />
          </li>
        ))}
      </ul>
    ) : block.startsWith('## ') ? (
      <h2 key={i} className="max-w-[880px] pt-5 text-[26px] leading-tight font-semibold tracking-[-0.04em] lg:text-[32px]">
        {block.slice(3)}
      </h2>
    ) : block.startsWith('```') ? (
      <pre key={i} className="w-full max-w-[880px] overflow-x-auto rounded-[12px] border border-white/20 bg-white/5 p-5 font-mono text-[15px] leading-6">
        <code>{block.slice(3)}</code>
      </pre>
    ) : (
      <p key={i} className={text}>
        <Inline line={block} />
      </p>
    ),
  );
}

// Макета статьи нет — собрано в стиле страницы кейса: шапка с хлебными крошками, затем обложка и текст.
export default function BlogPostPage({ post, more }: InferGetStaticPropsType<typeof getStaticProps>) {
  const { t, i18n } = useTranslation();
  const date = formatDate(post.date, i18n.language, 'long');

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated,
    image: post.image,
    author: {
      '@type': 'Person',
      name: 'Alexander Bangert',
      jobTitle: 'Founder & Lead Architect',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Bangert Studio',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/og-image.png`,
      },
    },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  const crumbs = [
    { name: t('caseStudies.page.home'), path: '/' },
    { name: t('blog.page.title'), path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  return (
    <>
      <SeoHead
        page="home"
        path={`/blog/${post.slug}`}
        title={`${post.title} | Bangert Studio`}
        description={metaDescription(post.excerpt, ...post.body.filter((line) => !/^(## |- |```)/.test(line)).map(stripLinks))}
        image={post.image}
        type="article"
        article={{
          publishedTime: post.date,
          modifiedTime: post.updated,
          author: 'Alexander Bangert',
          tags: [post.category],
        }}
        includeFaq={true}
        faqItems={post.faq}
        breadcrumbs={crumbs}
        schema={articleSchema}
      />
      <div className="min-h-screen bg-ink font-montserrat text-white">
        <Header />

        <main>
          <article>
            <header className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pt-[128px] pb-10 lg:px-20">
              <Breadcrumbs items={crumbs} />
              <div className="flex flex-col gap-5">
                <p className="flex flex-wrap gap-3 text-[14px] leading-6 tracking-[-0.02em]">
                  <time dateTime={post.date} className="opacity-60">
                    {date}
                  </time>
                  <span className="text-lime-fg">{t(`blog.page.${post.category}`)}</span>
                </p>
                <h1 className="max-w-[1400px] text-[clamp(2.5rem,5vw,6rem)] leading-none font-medium tracking-[-0.06em]">{post.title}</h1>
                <p className="max-w-[880px] text-[18px] leading-8 font-medium tracking-[-0.02em] opacity-60 lg:text-[20px]">{post.excerpt}</p>
              </div>
            </header>

            <div className="mx-auto grid w-full max-w-[1920px] gap-10 px-6 pt-10 pb-20 lg:grid-cols-2 lg:px-20">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] bg-white/5 lg:sticky lg:top-32 lg:self-start">
                <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col items-start gap-5">
                <ArticleBody body={post.body} />
                {post.link && (
                  <Link
                    href={post.link}
                    // Статьи о пакетах ведут на pub.dev — внешнее открываем в новой вкладке.
                    {...(post.link.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                    className="mt-5 flex items-center gap-2.5 rounded-[40px] bg-lime px-6 py-3 text-[14px] leading-6 font-semibold tracking-[-0.02em] whitespace-nowrap text-onlime transition-opacity hover:opacity-85"
                  >
                    {post.linkLabel}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/hero/arrow-dark.svg" alt="" width={24} height={24} />
                  </Link>
                )}
              </div>
            </div>
          </article>

          <section className="mx-auto flex w-full max-w-[1920px] flex-col gap-10 px-6 pb-20 lg:px-20">
            <h2 className="text-[clamp(2rem,4vw,4rem)] leading-none font-medium tracking-[-0.06em]">{t('blog.page.more')}</h2>
            <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-3">
              {more.map((p, k) => (
                <BlogCard key={p.slug} post={p} className={k === 2 ? 'md:hidden xl:flex' : ''} />
              ))}
            </div>
          </section>

          <Faq items={post.faq} />
        </main>

        <Footer />
      </div>
    </>
  );
}
