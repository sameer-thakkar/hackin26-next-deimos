import { Record } from 'immutable';

enum DeviceType {
	DESKTOP = 'DESKTOP',
	MOBILE = 'MOBILE',
}

export class DeviceStore extends Record({
	deviceType: DeviceType.DESKTOP,
	host: '',
	isBot: false,
	userAgent: 'Deimos/X.Y',
}) {
	public deviceType: DeviceType;
	public host: string;
	public isBot: boolean;
	public userAgent: string;

	constructor(props) {
		super(props);
	}
}
