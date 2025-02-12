export type ContentBlock = {
  type: 'paragraph' | 'image' | 'code';
  text?: string;
  url?: string;
  caption?: string;
  language?: string;
  content?: string;
};

export type Article = {
  id: string;
  title: string;
  summary: string;
  coverImage: string;
  content: ContentBlock[];
  author: string;
  authorAvatar: string;
  time: string;
  readingTime: string;
  tags: string[];
  icon: string;
};

export interface Message{
    id:string;
    title: string;
    author: string;
    target:string;
    time: string;
    content:string;
}
export interface Alumni{
    id:string;
    title: string;
    author: string;
    target:string;
    time: string;
    content:string;
    icon:string;
    name:string;
    birthday:string;
    phone:string;
    qq:string;
    address:string;
    hobby:string;
    background:string;
    type:string;

}