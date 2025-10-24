export enum Tab {
  Map = 'Map',
  Gallery = 'Gallery',
  Articles = 'Articles',
  Chat = 'Chat',
}

export interface Place {
  title: string;
  uri: string;
}

export interface GroundingChunk {
  maps: Place;
}

export interface Article {
  id: number;
  title: string;
  content: string;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export enum MessageRole {
    USER = 'user',
    MODEL = 'model',
}

export interface ChatMessage {
    role: MessageRole;
    parts: { text: string }[];
}