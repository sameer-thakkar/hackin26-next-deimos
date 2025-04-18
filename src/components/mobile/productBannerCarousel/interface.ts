import { type TSwiperSlideChangedCbProps } from '@headout/espeon/components/common/CustomSwiper';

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
	primaryCollectionId?: number;
	countryCode?: string;
	onSwipe: (e: TSwiperSlideChangedCbProps) => void;
	onGalleryOpen?: () => void;
	onGalleryChange: (galleryType: GalleryType) => void;
	onGalleryMediaClick: (galleryType: GalleryType, isVideo: boolean) => void;
}
