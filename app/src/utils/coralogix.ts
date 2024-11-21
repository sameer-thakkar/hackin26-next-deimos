import { sendServerLog } from 'Server/logger';

import { CoralogixLogSeverity } from 'Constants/constants';

export interface LogOptions {
	title: string;
	severity: 'INFO' | 'VERBOSE' | 'WARNING' | 'ERROR' | 'CRITICAL';
	id?: string;
	methodName?: string;
	metaData?: any;
	category?: string;
	traceToken?: string;
}

let CoralogixRum: any;

// dynamically loading coralogix-rum
export const loadCoralogixRum = async (): Promise<any> => {
	if (!CoralogixRum) {
		//@ts-ignore
		// eslint-disable-next-line import/no-unresolved
		({ CoralogixRum } = await import('@coralogix/browser'));
	}
	return CoralogixRum;
};

export const sendCoralogixLog = async ({
	title,
	severity,
	id,
	methodName,
	metaData,
	category,
	traceToken,
}: LogOptions): Promise<void> => {
	if (
		['production', 'test'].indexOf(
			process.env.NEXT_PUBLIC_NODE_ENV as string,
		) === -1
	) {
		return;
	}

	try {
		const isClient = typeof window !== 'undefined';

		const errorDetails = {
			tgid: id,
			methodName,
			// TODO
			// flowType: state?.product?.flowType ?? null,
			// user: state?.user ?? null,
			// device:
			// 	state?.deviceStore ?? isClient
			// 		? PlatformUtils.isDesktop()
			// 		: null,
			category: category ?? null,
			traceToken: traceToken ?? null,
			agentType: isClient ? 'CLIENT' : 'SERVER',
		};

		const logData = {
			metaData: JSON.stringify({
				...errorDetails,
				metaData: (() => {
					if (isClient && metaData instanceof ErrorEvent) {
						return {
							message: metaData?.message,
							name: metaData.error?.name,
							stack: metaData.error?.stack,
						};
					} else {
						return metaData;
					}
				})(),
			}),
		};

		if (isClient) {
			const coralogixRum = await loadCoralogixRum();
			if (!coralogixRum) return;
			coralogixRum.log(CoralogixLogSeverity[severity], title, logData);
		} else {
			sendServerLog({
				level: severity,
				message: JSON.stringify(errorDetails),
				err: metaData,
				category,
			});
		}
	} catch (e) {
		// error sending log
	}
};
