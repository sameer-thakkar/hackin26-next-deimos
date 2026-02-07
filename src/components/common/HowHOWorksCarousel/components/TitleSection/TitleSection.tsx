import React from 'react';

import { Box, Text } from '@headout/eevee';

import { titleSectionStyles } from './styles';

export type TTitleSectionProps = {
	heading: string;
	subtext?: string;
	isMobile?: boolean;
};

const TitleSection: React.FC<TTitleSectionProps> = ({
	heading,
	subtext,
	isMobile = false,
}) => {
	const styles = titleSectionStyles({ isMobile });

	return (
		<Box className={styles.root}>
			<Text as='h2' className={styles.heading}>
				{heading}
			</Text>
			{subtext && (
				<Text as='p' className={styles.subtext}>
					{subtext}
				</Text>
			)}
		</Box>
	);
};

export default TitleSection;
