/**
 * Created by bhavya on 10/5/17.
 */
import { Record } from 'immutable';

class UGCUpload extends Record({
	uploaderId: null,
	uploaderName: null,
	caption: null,
	description: null,
	mimeType: null,
	url: null,
	tourId: null,
	tourGroupId: null,
	altText: null,
	experienceName: null,
}) {
	public uploaderId: string;
	public uploaderName: string;
	public caption: string;
	public description: string;
	public mimeType: string;
	public url: string;
	public tourId: number;
	public tourGroupId: number;
	public altText: string;
	public experienceName: string;

	constructor(props) {
		super(props);
	}
}

export default UGCUpload;
