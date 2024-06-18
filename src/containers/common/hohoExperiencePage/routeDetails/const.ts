export const itinerary = {
	itineraryDetails: {
		title: 'Itinerary Demo',
		cruisetitle: null,
		cruiseFrequency: null,
		cruiseFirstDepartureTime: null,
		cruiseLastDepartureTime: null,
		cruiseMapLink: null,
		menuImageLink: null,
		routetitle: null,
		frequency: null,
		routeMapLink: null,
		firstDepartureTime: null,
		firstDepartureStop: null,
		lastDepartureTime: null,
		lastDepartureStop: null,
		duration: {
			hours: 10,
			minutes: 30,
		},
		modeOfTravel: 1,
	},
	sections: [
		{
			id: 14,
			type: 'startposition',
			position: {
				lat: 40.78309,
				lng: -73.97132,
			},
			title: '225 Central Park West',
		},
		{
			id: 17,
			type: 'stop',
			childSections: [18],
			position: {
				lat: 40.81155,
				lng: -73.94648,
			},
			title: 'Harlem',
		},
		{
			id: 18,
			type: 'attraction',
			parentSectionId: 17,
			position: {
				lat: 40.810017,
				lng: -73.95006,
			},
			title: 'Apollo Theater',
		},
		{
			id: 19,
			type: 'stop',
			childSections: [20, 21, 22, 23],
			position: {
				lat: 40.844784,
				lng: -73.86483,
			},
			title: 'The Bronx',
		},
		{
			id: 20,
			type: 'attraction',
			parentSectionId: 19,
			position: {
				lat: 40.829643,
				lng: -73.92618,
			},
			title: 'Yankee Stadium',
		},
		{
			id: 21,
			type: 'attraction',
			parentSectionId: 19,
			position: {
				lat: 40.790665,
				lng: -73.82573,
			},
			title: 'Malba',
		},
		{
			id: 22,
			type: 'attraction',
			parentSectionId: 19,
			childSections: [],
			position: {
				lat: 40.82117,
				lng: -73.89774,
			},
			title: 'Big Pun Mural',
		},
		{
			id: 23,
			type: 'attraction',
			parentSectionId: 19,
			childSections: [],
			position: {
				lat: 40.801743,
				lng: -73.82993,
			},
			title: 'Whitestone Bridge',
		},
		{
			id: 24,
			type: 'stop',
			parentSectionId: null,
			childSections: [26],
			position: {
				lat: 40.728226,
				lng: -73.79485,
			},
			title: 'Queens',
		},
		{
			id: 26,
			type: 'passBy',
			parentSectionId: 24,
			position: {
				lat: 40.74003,
				lng: -73.8407,
			},
			title: 'Flushing Meadows Corona Park',
		},
		{
			id: 28,
			type: 'stop',
			childSections: [30],
			position: {
				lat: 40.678177,
				lng: -73.94416,
			},
			title: 'Brooklyn',
		},
		{
			id: 30,
			type: 'passBy',
			parentSectionId: 28,
			childSections: [],
			position: {
				lat: 40.706085,
				lng: -73.996864,
			},
			title: 'Brooklyn Bridge',
		},
		{
			id: 31,
			type: 'stop',
			parentSectionId: null,
			childSections: [],
			position: {
				lat: 40.575542,
				lng: -73.9707,
			},
			title: 'Coney Island',
		},
		{
			id: 32,
			type: 'endPoint',
			parentSectionId: null,
			childSections: [],
			position: {
				lat: 40.703316,
				lng: -73.988144,
			},
			title: 'Dumbo, 225 Central Park West',
		},
	],
	id: 4,
	title: 'Itinerary Demo',
	subCategoryId: 1143,
	supportedContentLanguages: ['EN'],
	// encodedPolyline: "sl|wF`nnbMtKjH|E~CJHv@f@Sj@iAtD}A`Fm@nBjAv@rHfFbPlK|QvLzQ~LpHrEbAp@^TKZa@pAc@tAcAdDs@zByB~GeC~HQh@v@j@lChBtKbH|I|FvJtGjN~ItElCfBlAl@y@NYb@{@`@cAXLMrEWtAoLh_@kObf@kTnq@eA|GJjDVnAjAhChElDlFlClEhC~@AfAg@fAqBJgBQoAo@oAiAu@iIoCcJwAkCd@wArAiEhLwD|KyFdRyDfKwDrJ_IpWkBlHoAnDa@XuCO{Cg@iBw@eCsAsEqCmG_DuEqDqSwQaH_Fo@e@n@d@`H~EpB|AlLdKdHhHfJbGvMxHhEhCrCnBtDfCnBz@rDp@hGrCpGdEz\pUtQ`LhC`CfDhFd@b@Yj@QZeAxA}ArAqDvAoFtAoAb@kUlLsInEyJjEkIh@aDr@yB|CcBnEoA`DYr@aAzBnAdAjBxAVRhGdFrHvFlQ~KxKzGnBtAN^OpAD|@z@n@|@Wd@oARiAp@_@nCcAxO{G~p@kYlXsLzA^b@bAz@rBrExCdB}FhHdBpEdAlFhAfIfBfD~AjBzCd@rBn@xNxBdg@HpGQxEiAnHuBdG{H`PaEdJ_ClNkCnQ}DdP}ExMmCzIa@hF|@xK\jBVbE_@z@_@RgAc@Ou@b@iBbDyH`@uHU{G`@eFvG_TpDiRjCkSx@oD|BsF~DkI`C}E`DgGfCwJhBqKd@}CFc@^I~@^f@T`AnBGvBmArGJ|Dt@nAlDlCvIzJxLhNdKrJnQpKxJvFvBjCvAfCTpBMjCaBfJw@`DiBxFsCfIgDfNcDlRu@tCaBdCBj@Vd@t@Zl@wDfDqTlEkRfGkQtIg_@zDkQlBiHtJm[zUmv@|BcJdAiD{@aGoEiZ}B}Na@sCf@_JrAyVn@kLl@cOq]{Oy@e@qBQgNiAmBQa@Ez@{SXcHEe@s@G}Fg@cE_@gFm@{BUaAKO[LwGGkC@cEl@sEfDwRvAu_@lAoPlGgv@jAcTjA_EjAkBhDuFnHcKjBmCtAE~@z@PlA{@bEy@vMStEgBU}C]_H}@gIs@ma@oBmRw@eL_@wETgDKgEoBmHcBy@OWAKSMyAeAoAyE_Di@]Qf@aBfFQx@n@D`Ef@pKlAxDv@jDbB`Cp@~A@lKExYjA|[zAlM|@vM|AvWlD|Ev@hCb@j@_BvEwMjEeMbEeLfB}Ej@}AHWLRp@n@`@^x@n@dDmE`OcSzHmKrXo_@lLqOxFeJvAu@`GDpFLlCJXUBwBF_EL}HHqFmFlBiBr@cG`CkIxDyHlDyExB",
	encodedPolyline:
		'_m|wFvmnbMuZeSiCgBaCuA{B{A}@s@__@gVu^eVGQmA{@BWG_@OSKGnEoNJa@oH}EaOyJ}T}N}ZmSGRGPr@`@hAr@pF{PbJiYt@gCuB}AuIsFgHyECKsBuAoJmGW[Oc@Ek@F}FFuBLi@v@}Bx@Vj@LxElBn@Ft@GVINUd@i@^q@BIr@q@@ShAqA`K_OlAyBr@eBdAcDbJ_[hBwF^gAHa@pCaIdA{C`@gBd@mCL_BB}ACuAMuAUkAmDwJe@gAmAkDaDcJS_A{AmEeCcIo@sAgJ{Nm@eAaB_CoRoZq@oAoAiBmAqAqDoDiFqFwMgMuEuEuBiCSSa@SaAsA_FaJq@aA{@}@{CaCUWsAi@sBi@qAQiDWeFSyB[}L_AoD[iASwAe@_DsAgBiAwLsJyCoBuF}BkC}AgC{A_@_@g@u@e@oAM}@K{AEgAE[OIgEk@E_BIc@f@}UuAaAgFcDo@]i@i@aFwD]_@{GkMc@iAU{@}CcVbHiBd@nD_Dv@cCp@f@`E`PgEvAa@jDuAfBy@|B_A`V{BbD]LIfEa@|Da@`BOb@KOsAOmCVOT]Le@Dk@Ec@K_@S[II`@aC~@_FAe@nAoH?a@zMyp@l@}BzAeEbBqEd@aBh@eDNmBHuBCwCm@cKaAmNEoCBwCBm@d@iE`@kClAwEnDkMxAkGjLii@dAsDtA_EnJ_VrBmG|AaG`BwHhBoJ@_@nEyT`@gCL_ApAsN`A{Nf@mEl@eD|@oD~@sCxAgDdB{CjBgC`CgCfB{ApBsA~@e@jEeBxAc@vCa@`CMjJCbi@E~m@O`DGlCYxBa@rC{@dBw@r@g@lBgAjCuBrCwCbBaCtF{IzAqBhBoBrAmAxDcCpBcAnCcApCo@|Eo@tKiAhDMxW_@jDW`De@pCq@rC_A~|@}_@zCaAjDu@tI}ApZmGdEkA`]eMvLoERN`@@p@Rp@h@d@p@^bA\\hBF`@nAdGfAzEF\\Rb@nAdPf@xDtDdTtIxe@E^RxAHbB?F~@jF`@dCnc@jAvDJhATb@R`Ap@JFhB?rAGdAYxAc@~Bw@rApIjCYt@EtEi@q@aMJAbF}ApAYp@WzAu@`CqAxAcAr@UxAKdDIfFArCB\\DVhAJj@Pp@hCfNfAlFl@hAfA~ATl@PFhAtFzC~OrA~Kj@bHb@`IRbIDpGKtNHpZF~IGlCSlBOx@gBbIYbDQfDCtFBv@FZh@jJDzA?fCJnBTdAd@~@lBzB\\h@XTh@z@v@bB\\hAr@~DVdBNt@b@nAfExJxFhMtAfCrCpEl@vAf@lBnAtFr@~BtCxGt@lB`@`BZrB\\`ERzEFtFDvILxBZrBf@fBp@|Ah@~@pAxAtAbA|BxArAnAvAfB~@dBn@`Bh@tBZrBt@lGd@nB~BfHVnAJr@JlB?fBMlBo@`HKnCArCHpCLrB\\fC^hB`@nAb@dAd@z@`AlAhAx@pAn@~AZvEx@|@Zx@h@f@b@p@z@h@bA`@lATnAtAnNZlAf@jAl@v@zDfEdArAp@b@lAf@d@b@Vb@|@vC\\j@b@\\t@RdAFb@RZ\\Rf@Jn@X`G^|GPnDn@~D|BrNjAfJ|@pHVlAb@hAj@z@r@t@rTrPzBtBnEtEpCbCzDrCrAt@nAb@t@NZNvEh@x@Xr@j@l@v@z@fB\\lBJnAFXB`BG\\CbDeBlEyGvNfFdFfAjA~IxLVPLDfJ`@SzG_@|RkCfkAa@jRmDpcBL@RBxAas@DsA`EylB^eSb@gUZcP@qC^iRRgEt@gLDcC?oEIgJB[KuD|F_Atz@gNnNaCl@W|AaA|@w@~NwJTARKpAeAlH}EzQcM`EkCfAo@zF_EbAo@pB{AtKeM~@eAn@q@bMwNvH{I\\QjCAxBClAFn@LhBl@hAb@\\AtTvIbD`BpDxBtCpBbCtBtCrChCxCnBjCtBjDdJdPpI|N~NrWnBtCpB~BxAvAjB~ArBnAnB~@|Bt@bCb@fCT~ABtBGpJg@lIUrIEzFBrDRzDf@fDr@dLrCfDh@|KhA~B`@dBf@rBv@tBjAzAfAnBfB`BnBtArBfAtBjAnCbErK|@dBhA`BbAnAlBbBjBlA|BbAzCz@zATrBNhC@~BOfEk@|BGjBDbBPpB`@pBr@jCtAjAx@~AzApA`Br@lAlIvRx@fCh@zBt@lE^fDb@lFT~ELdG?nFEhEMxD]dGe@`Fa@|CoA|HmBlJoAbG_@fCU~BIhBExCDpDFfB`@xFrBfSv@dKf@dIp@fPZnM@hEGnC[rFa@fE[tFI~E@xEFtCPfE~@jLKP?ZHrBAz@KtC@z@VpDRhQ?dAzXxDt\\zEz@\\RLQp@i@hCWtAKv@XoB|@eEPq@aAa@iMoBcXsD_Eo@gBa@uFu@DxEDp@rAhEJzAPdDXrCFFp@tCHr@PNv@vGn@jHTnDJhDAzEMlEa@lGaA`LeArJcA|Hk@vDq@`D_AbDy@dC_ApB{AfCuAbBkBfBqA~@aDbBcJpDuCvAoCfBwD`DoClCaDtDaCbD_CnDeAnBy@lB{@hCu@`Dg@|CcA`Ha@hB}@tC}ArD_Qn[oAtCuAtDqAjEgAxEoEjWmBhJeDjOa@tCUvCIbC?dCX~JDvEGfCQvBWfBQbAo@zBk@fBmAjCgB~CkAbBe@j@_A`AmBbB{AdA}JrFaBfAeBvAiBjBoBfCoBjCgAlAkB~AcBhA}BhAgCx@iCh@yJlAcIhAyCZ_FZyDJaHDqJMcFScJs@mDi@iCk@iJ_DcOwFmOoGeDiAgDiAaBo@qAw@oAkAy@gAq@qAo@gB_@{A[cCQiCCcCD}CHiA^{Cd@eC^_B|BqG`@{A\\cBTkBHkBAqBM}B[}Ba@aBk@yAcAsBsCiEyEmFeJoJsM_NmHyHEScbBefBwB}BqA}@qAi@oA[wBQs@?qAJyAXeBn@kB|@kPhJePvI}@^kHvDQ?sAf@QCiCpAsCjBuCvBw@d@M@e@Zw@?g@MgeA}`@Q|@IJUjAa@n@aAt@q@ViAPqA@q@CQFgCq@kE{AiLkEoM}E}@g@]Y}AoB{AyCu@kBg@kBe@eCSqBGsB@cCJmCnBwUZgB\\mAr@{Al@}@dAmA\\Gr@a@f@EX?j@\\NTNl@@l@Gb@OZSZmA`AKP{VhL',
};

export const icons = {
	default: 'https://cdn-imgix-open.headout.com/itinerary/map/empty-pin.svg',
	start: 'https://cdn-imgix-open.headout.com/itinerary/map/start-pin.svg',
	end: 'https://cdn-imgix-open.headout.com/itinerary/map/end-pin.svg',
	passBy: 'https://cdn-imgix-open.headout.com/itinerary/map/pass-by-landmark.svg',
};

const getIconProps = (url: string, size = [45, 50], anchor = [22, 38]) => ({
	iconUrl: url,
	iconSize: size,
	iconAnchor: anchor,
	popupAnchor: [0, -30],
});

export const iconsSetup = {
	default: getIconProps(icons.default),
	start: getIconProps(icons.start),
	end: getIconProps(icons.end),
	passBy: getIconProps(icons.passBy, [20, 20], [10, 10]),
};

//TODO: remove any
export const NumberedMarkerIcon = ({ title, stopNumber }: any) => `
    <div style="position: relative;">
      <img style="width: 45px; height: 50px;" src="${icons.default}" alt="marker for ${title}" />
    <p style="position: absolute; top: 30%; display: flex; justify-content: center; align-items: center; width: 100%;">
      <span style="font-size: 1rem;">${stopNumber}</span>
      </p>
      </div>
  `;
