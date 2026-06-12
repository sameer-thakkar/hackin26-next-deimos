import type { TProductCardDescriptor } from '@headout/espeon/components/ProductCard';

import type { TProductDescriptor } from 'Components/common/descriptors/interface';

export type TExtractProductCardDescriptors = (props: {
	descriptors: TProductDescriptor[] | undefined;
	cancellationLabelClassName?: string;
}) => TProductCardDescriptor[] | undefined;
