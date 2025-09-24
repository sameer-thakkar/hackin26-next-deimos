import type { TCitySection } from 'Zustand/slices/citySections/types';
import type { TStoreState } from 'Zustand/type';

export type TComponentRegistry = {
	[type: string]: TComponent;
};

export type TStoreLoadedData = (data: any, props?: any) => void;

export type TComponent = {
	Component: React.ComponentType<any>;
	componentPropsSelector?: () => any;
	storeLoadedData?: TStoreLoadedData;
	rStoreLoadedDataPropsSelector?: (state: any) => any;
	zStoreLoadedDataPropsSelector?: (state: TStoreState) => any;
	ComponentLoader?: React.ReactNode;
	getSectionMetaData?: (loaderResponse: any) => Record<string, any>;
	dataLoader?: (props: {
		section: TCitySection;
		cityCode: string;
		lang: string;
		currencyParam: string;
		storeLoadedData?: (data: any) => void;
		isBot?: boolean;
	}) => Promise<any>;
};
