import { Icon } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';

import type { TDescriptorIconProps } from 'Components/common/descriptors/interface';

const DescriptorIcon = ({ iconUrl, fallbackIcon }: TDescriptorIconProps) => {
	if (iconUrl) {
		return <Image url={iconUrl} alt='' width={18} height={18} />;
	}
	return <Icon svg={fallbackIcon} />;
};

export default DescriptorIcon;
