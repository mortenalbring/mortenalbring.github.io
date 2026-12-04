import type {FC} from 'react';
import type {FolderItem} from '../../types';
import type {PopupComponent} from '../index';
import {T} from '../../i18n';
import './BlogPost.css';

/**
 * Blog posts live one-per-file in ./posts/. To add a post, create
 * `posts/YYYY-MM-DD-some-slug.tsx` exporting:
 *   - `meta`: { date, title: { en, no? } }
 *   - a default component rendering the body (use <Localized> for EN/NO)
 * It then appears automatically as a document in the desktop "Blog" folder,
 * newest first.
 */
export interface BlogPostMeta {
    /** ISO date, e.g. '2026-06-05'. */
    date: string;
    title: { en: string; no?: string };
    /** Optional emoji icon for the file in the Blog folder. */
    icon?: string;
}

interface BlogPostModule {
    meta: BlogPostMeta;
    default: FC;
}

export interface BlogPost extends BlogPostMeta {
    slug: string;
    popupId: string;
    Body: FC;
}

const modules = import.meta.glob<BlogPostModule>('./posts/*.tsx', {eager: true});

export const blogPosts: BlogPost[] = Object.entries(modules)
    .map(([path, mod]) => {
        const slug = path.replace(/^.*\/posts\//, '').replace(/\.tsx$/, '');
        return {...mod.meta, slug, popupId: `blog-${slug}`, Body: mod.default};
    })
    .sort((a, b) => b.date.localeCompare(a.date));

/** Folder children for the desktop "Blog" folder. */
export const blogFolderItems: FolderItem[] = blogPosts.map(post => ({
    id: post.popupId,
    name: post.title,
    icon: post.icon ?? '📄',
    popup: post.popupId,
}));

function makeReader(post: BlogPost): PopupComponent {
    const Reader: PopupComponent = () => (
        <article className="blog-post">
            <header className="blog-post-header">
                <h1 className="blog-post-title">
                    <T en={post.title.en} no={post.title.no ?? post.title.en}/>
                </h1>
                <time className="blog-post-date" dateTime={post.date}>{post.date}</time>
            </header>
            <div className="blog-post-body">
                <post.Body/>
            </div>
        </article>
    );
    Reader.displayName = `BlogPost(${post.slug})`;
    return Reader;
}

/** Popup registry entries, one per post. */
export const blogPostRegistry: Record<string, { en: PopupComponent }> = Object.fromEntries(
    blogPosts.map(post => [post.popupId, {en: makeReader(post)}])
);
