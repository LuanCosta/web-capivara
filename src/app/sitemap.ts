import type { MetadataRoute } from "next";
import { getNewsById, getNewsPage, type News } from "@/lib/data";
import { isSubstantialNews } from "@/lib/content-quality";

export const revalidate=3600;

const toDate=(value?:string)=>{
  if(!value)return undefined;
  const parsed=new Date(value);
  return Number.isNaN(parsed.valueOf())?undefined:parsed;
};

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const base=(process.env.NEXT_PUBLIC_SITE_URL||"https://usecapivara.com.br").replace(/\/$/,"");
  const routes=["","/noticias","/politicos","/meu-voto","/capivara","/em-alta","/sobre","/politica-editorial","/uso-de-ia","/politica-de-privacidade","/contato"];
  // Keep the sitemap focused on recent, complete editorial pages. Older and
  // thin records remain reachable to readers but explicitly return noindex.
  const recent=await getNewsPage(null,30);
  const news=(await Promise.all(recent.items.map(item=>getNewsById(item.id).catch(()=>null))))
    .filter((item):item is News=>item!==null&&isSubstantialNews(item));
  return [
    ...routes.map(route=>({url:`${base}${route}`,changeFrequency:"daily" as const})),
    ...news.map(item=>({
      url:`${base}/noticias/${encodeURIComponent(item.id)}`,
      lastModified:toDate(item.publishedAt),
      changeFrequency:"weekly" as const,
      priority:.8,
    })),
  ];
}
