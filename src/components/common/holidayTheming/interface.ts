export interface IRiveAnimation {
	illustrationType: 'animation';
	assetUrl: string;
	artboard?: string;
	anchor?: 'top' | 'bottom';
}

export interface IParticleAnimationProps {
	assetUrl: string;
	minAssetSize?: number;
	count?: number;
	animationDurationInSeconds?: number;
	origin?: 'top' | 'bottom';
}

export interface IParticleIllustration extends IParticleAnimationProps {
	illustrationType: 'particle';
}

export interface IHolidayIllustrationProps {
	desktop: IRiveAnimation | IParticleIllustration;
	mobile?: IRiveAnimation | IParticleIllustration;
}

export interface IHolidayProps {
	illustration: IHolidayIllustrationProps | null;
	includedCountries?: string[];
	includedCollectionIDs?: number[];
	startDate: string;
	endDate: string;
}

export interface IHolidayThemingProps {
	isMobile?: boolean;
	country: string;
	primaryCollectionId?: number;
}
