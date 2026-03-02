import { Box, Button, Input, Text } from '@headout/eevee';
import MailIcon from '@headout/onix/web/ui/stroke/Mail';

import { strings } from 'Constants/strings';

import { styles } from './styles';
import type { TSignUpFormProps } from './types';

export const SignUpForm = ({
	email,
	emailError,
	isLoading,
	onEmailChange,
	onEmailBlur,
	onClaim,
}: TSignUpFormProps) => (
	<Box className={styles.heroMobileFooter}>
		<Box className={styles.signUpMobileContainer}>
			<Text className={styles.signUpTitle}>
				{strings.CREATORS_CAMPAIGN.HERO.SIGNUP_TO_CLAIM_REWARD}
			</Text>
			<Box className={styles.signUpMobileForm}>
				<Input
					type='text'
					placeholder={
						strings.CREATORS_CAMPAIGN.HERO.EMAIL_PLACEHOLDER
					}
					suffix={<MailIcon />}
					value={email}
					onChange={e => onEmailChange(e.target.value)}
					onBlur={onEmailBlur}
					error={emailError}
				/>
				<Button
					as='button'
					size='medium'
					variant='primary'
					btnType='black'
					primaryText={strings.CREATORS_CAMPAIGN.HERO.CLAIM_NOW}
					onClick={onClaim}
					state={isLoading ? 'loading' : 'default'}
				/>
			</Box>
		</Box>
	</Box>
);
