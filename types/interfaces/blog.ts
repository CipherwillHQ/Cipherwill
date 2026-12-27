// Defines the public blog listing's route props and table-of-contents items.
// Owns the query parameter shape shared by rendering and metadata.
// Does not define database records or article content.
export interface BlogListingPageProps {
  searchParams: Promise<{
    cursor?: string | string[];
  }>;
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}
