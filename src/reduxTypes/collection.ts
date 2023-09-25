import { MediaType, TMedia } from 'ReduxTypes/generics';

export type Video = TMedia<MediaType.VIDEO>;

export type Videos = Array<Video>;
