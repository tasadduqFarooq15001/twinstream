# SEO baseline and comparison

"Before" is the live site on 28 December 2026, checked with claude-seo 3.0.1 (90 pages crawled).
"After" is the new version on a local build of the same day. It has to be measured again once it is live.

| Check | Before | After |
|---|---|---|
| Broken internal links, missing titles, missing descriptions | 0 | 0 |
| Project titles that said "TwinStream" twice | All 8 client projects | 0 |
| Pages sharing a title with another page | 4 pairs (English text on Arabic pages), plus contact links | 0 of 99 pages in the sitemap |
| Main pages with a very short title | 6 of 9 checked | 0 |
| Card pictures without width and height | Yes | Fixed |
| Service pages with their own questions and a direct answer | 0 of 13 | 13 of 13, English only |
| Breadcrumb and WebSite markup | Projects only, none | Services, projects, articles, about; Home |
| Share picture of 1200x630 per project | No | Yes |
| robots.txt names Google, Bing, OpenAI, Perplexity and Claude search bots | Allowed by the general rule | Named and allowed |
| Those five bots get the page (status 200) | Yes | Not yet checked live |

## Known and accepted

- "First image is lazy loaded" on Home, service and project pages: that picture is far below the first screen.
- About and Contact have little text. About needs real founder information.
- `/contact?service=...` addresses repeat the contact page on purpose. Their canonical address is `/contact`.

## Not measured

- Rankings, search volume and visits: no Search Console or analytics account is connected.
- Google's Rich Results Test. Required fields were checked by script only.

## Simple 30-day plan

1. **Week 1:** connect Search Console and Bing, send the sitemap, check the service answers, add founder information.
2. **Week 2:** add real examples to two articles and publish them. Fill in "Goal" and "What we did" for each project.
3. **Week 3:** publish the other two articles. Ask three clients for a short video and written permission.
4. **Week 4:** read Search Console: which searches show the site, which pages are not indexed. Improve those pages first.
