import { SwiperSlideChangedCbProps } from 'Components/common/customSwiper/interface';

export type ImageUpload = {
	url: string;
	alt: string;
	youtubeUrl?: string;
};

export type GalleryType = 'Headout Gallery' | 'Guest Snapshots';

type Review = {
	reviewerImageUrl: string;
	nonCustomerName: string;
	reviewTime: string;
};

export interface IProductBanner {
	imageUploads: ImageUpload[];
	videoUrl?: string;
	reviews?: Review[];
	onSwipe: (e: SwiperSlideChangedCbProps) => void;
	onGalleryOpen?: () => void;
	onGalleryChange: (galleryType: GalleryType) => void;
	onGalleryMediaClick: (galleryType: GalleryType, isVideo: boolean) => void;
}
