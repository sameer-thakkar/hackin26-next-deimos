export type TProps = {
	nonCustomerName?: string;
	rating?: number;
	title?: string;
	content?: string;
	reviewerImageUrl?: string | null;
	reviewTime?: number;
	reviewMedias?: any[];
	experimentVariant?: string;
	translatedContent?: string;
	useTranslatedContent?: boolean;
	sourceLanguage?: string;
	currentLanguage: string;
};
