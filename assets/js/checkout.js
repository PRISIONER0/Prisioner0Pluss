/* PRISIONER0 — selector de compra. No modifica sesiones ni almacenamiento VIP/PREMIUM. */
(function () {
    "use strict";
    const API = "https://prisioner0-payments.javiieergutierrez01.workers.dev";
    const DISCORD = "https://discord.gg/BS7uRGx62m";
    const MAX_RECEIPT = 1048576;
    let dialog, config, widget, captchaToken = "", loadingCaptcha, previousFocus, captchaGeneration=0;
    const preview = location.protocol === "file:" || ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
    let brStep="qr",brReference="";
    let termsDeadline=0,termsTimer,termsScroll=0;
    const previewConfig = {pix:{available:true,mode:"on",vip_minor:1151,premium_minor:2887},ok:true,enabled:true,site_key:null,bank_alias:"prisioner0",methods:{mp:true,transfer_ar:true,pix_br:true,pp_once:true,pp_recurring:true},prices:[
        {provider:"mercadopago",product:"vip",currency:"ARS",amount_minor:350000,allow_extra:true,recurring_available:true},
        {provider:"mercadopago",product:"premium",currency:"ARS",amount_minor:900000,allow_extra:true,recurring_available:true},
        {provider:"paypal",product:"vip",currency:"USD",amount_minor:199,allow_extra:true,recurring_available:true},
        {provider:"paypal",product:"premium",currency:"USD",amount_minor:499,allow_extra:true,recurring_available:true}
    ]};
    let product = "vip", region = "ar", method = "mp", busy = false, requestId, signature = "", done = false;
    const spanish = {
        title:"Obtener código",sub:"Elegí tu acceso y la forma de pago.",plan:"1. Elegí tu membresía",region:"2. Elegí tu región",
        vip:"Sin publicidad y descargas directas",premium:"Todos los beneficios VIP + catálogo exclusivo",ar:"Argentina",br:"Brasil",latam:"Latinoamérica",intl:"Internacional",
        argSub:"Pesos argentinos",brSub:"PIX",latSub:"Pagos locales",intSub:"Tarjeta o PayPal",active:"Disponible",soon:"Próximamente",off:"No disponible",manual:"Atención manual",
        email:"Correo para recibir el código",confirm:"Confirmá tu correo",extra:"Aporte extra (opcional)",emailNote:"Revisá bien el correo. Recibirás el código después de confirmarse el cobro.",
        submit:"Continuar al pago",request:"Enviar solicitud",discord:"Contactar por Discord",close:"Cerrar",total:"Total",verify:"Completá la verificación de seguridad",
        accepted:"Solicitud registrada",ref:"Número de pedido",missing:"No pudimos conectar con el sistema. Podés consultar por Discord.",
        transfer:"Transferencia directa",transferHelp:"Si preferís apoyar sin la comisión de procesamiento de Mercado Pago, transferí el importe indicado al alias y adjuntá el comprobante.",
        hours:"Atención manual de 11:00 a 02:00 (hora argentina, UTC−3).",receipt:"Comprobante de pago (JPG, PNG o PDF, hasta 1 MB)",operation:"Número de operación",
        copy:"Copiar",copied:"Copiado",acceptOnce:"Acepto una compra única de 30 días, sin renovación automática. El código se envía después de verificar el pago.",
        acceptRecurring:"Acepto el cobro indicado cada 30 días hasta que cancele la suscripción. El aporte extra, si lo incluyo, también se cobrará en cada renovación.",
        acceptManual:"Entiendo que el pago se verifica manualmente y recibiré el código al confirmarse el ingreso del dinero.",
        mp:"Mercado Pago — renovación automática",ppOnce:"PayPal — compra única (tarjeta, si está disponible)",ppRecurring:"PayPal — suscripción con cuenta PayPal",
        ppNote:"La compra única no se renueva. La opción de pagar sin cuenta depende de PayPal, del país y de la tarjeta.",
        latNote:"Los métodos de pago locales se habilitarán próximamente. Mientras tanto, podés consultar las opciones internacionales.",
        unavailable:"Este método todavía no está habilitado.",goIntl:"Ver opciones internacionales",waiting:"Preparando tu compra…",success:"Guardá el número de pedido y esperá la confirmación por correo. No repitas el pago.",
        mailFail:"La solicitud quedó registrada; si la respuesta demora, consultá por Discord indicando tu número de pedido.",
        verifyMail:"Los correos no coinciden.",fileError:"El comprobante debe ser JPG, PNG o PDF y pesar hasta 1 MB.",
        privacy:"Usaremos tu correo y, si corresponde, el comprobante para gestionar el pedido. No adjuntes datos de tarjeta, contraseñas ni documentos de identidad."
    };
    const portuguese = {
        title:"Obter código",sub:"Escolha seu acesso e a forma de pagamento.",plan:"1. Escolha sua assinatura ou acesso",region:"2. Escolha sua região",
        vip:"Sem anúncios e downloads diretos",premium:"Todos os benefícios VIP + catálogo exclusivo",ar:"Argentina",br:"Brasil",latam:"América Latina",intl:"Internacional",
        argSub:"Pesos argentinos",brSub:"PIX",latSub:"Pagamentos locais",intSub:"Cartão ou PayPal",active:"Disponível",soon:"Em breve",off:"Indisponível",manual:"Atendimento manual",
        email:"E-mail para receber o código",confirm:"Confirme seu e-mail",extra:"Contribuição extra (opcional)",emailNote:"Confira seu e-mail. O código será enviado após a confirmação do pagamento.",
        submit:"Continuar para o pagamento",request:"Solicitar QR Code PIX",discord:"Entrar em contato pelo Discord",close:"Fechar",total:"Total",verify:"Complete a verificação de segurança",
        accepted:"Solicitação registrada",ref:"Número do pedido",missing:"Não foi possível acessar o sistema. Entre em contato pelo Discord.",
        transfer:"Transferência direta",transferHelp:"Transfira o valor indicado e envie o comprovante.",hours:"Atendimento das 11h às 2h da madrugada (horário da Argentina — UTC−3).",
        receipt:"Comprovante de pagamento (JPG, PNG ou PDF, até 1 MB)",operation:"Número da operação",copy:"Copiar",copied:"Copiado",
        acceptOnce:"Aceito uma compra única de 30 dias, sem renovação automática. O código será enviado após a confirmação do pagamento.",
        acceptRecurring:"Aceito a cobrança a cada 30 dias até cancelar a assinatura. A contribuição extra também será recorrente.",
        acceptManual:"Entendo que o pagamento será conferido manualmente e receberei o código após a confirmação.",
        mp:"Mercado Pago — renovação automática",ppOnce:"PayPal — compra única",ppRecurring:"PayPal — assinatura automática",
        ppNote:"A compra única não se renova. O pagamento sem conta depende do PayPal.",
        latNote:"Os métodos locais serão disponibilizados em breve. Consulte as opções internacionais.",
        unavailable:"Este método ainda não está disponível.",goIntl:"Ver opções internacionais",waiting:"Enviando sua solicitação…",
        success:"Guarde o número do pedido. Aguarde nosso contato por e-mail. Envie o comprovante e o número da operação respondendo ao e-mail com o QR, ou por mensagem privada no Discord.",
        mailFail:"Sua solicitação foi registrada. Se a resposta demorar, fale conosco pelo Discord e informe o número do pedido.",
        verifyMail:"Os e-mails não coincidem.",fileError:"O comprovante deve ser JPG, PNG ou PDF e ter até 1 MB.",
        privacy:"Usaremos seu e-mail e, quando necessário, o comprovante para processar seu pedido. Não envie dados de cartão, senhas ou documentos de identidade."
    };

    // QRCode by Kazuhiko Arase (MIT); bundled locally from qrcode-terminal. No third-party payment data transmission.
    const PriQRCode=(()=>{const m={'./QR8bitByte':function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

},'./QRBitBuffer':function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

},'./QRErrorCorrectLevel':function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


},'./QRMaskPattern':function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

},'./QRMath':function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

},'./QRMode':function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

},'./QRPolynomial':function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

},'./QRRSBlock':function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

},'./QRUtil':function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

},'./index':function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

}},cache={};function require(k){if(cache[k])return cache[k].exports;let x=cache[k]={exports:{}};m[k](x,x.exports,require);return x.exports;}return require("./index");})();
    // Estado del pedido PIX protegido por un token distinto de su referencia pública.
    let pixOrder=null,pixPoll=0,pixTick=0,pixBusy=false,pixEpoch=0,pixCurrent=null,pixClock=0,pixLocalClock=0;
    const PIX_STORAGE="pri-pix-active-v1";
    let pixEmail=null;
    function needsPixEmail(){return method==="pix_br"&&config?.pix?.email_required!==false;}
    function verifiedPixEmail(){return !!(pixEmail?.verified&&pixEmail.email===$("email").value.trim().toLowerCase()&&Date.now()<pixEmail.expires_ms);}
    function updatePixEmail(){
        const enabled=needsPixEmail(),verified=enabled&&verifiedPixEmail(),email=$("email").value.trim().toLowerCase(),sent=enabled&&pixEmail?.email===email&&Date.now()<pixEmail.expires_ms;
        $("confirm-box").hidden=enabled;$("confirm").disabled=enabled;$("confirm").required=!enabled;
        $("pix-email-box").hidden=!enabled;
        $("pix-email-send").disabled=busy||!captchaToken||verified||!email||!$("email").validity.valid;
        $("pix-email-send").textContent=verified?"E-mail verificado":sent?"Reenviar código":"Enviar código por e-mail";
        $("pix-email-code-box").hidden=!sent||verified;
        $("pix-email-code").disabled=!sent||verified||busy;
        $("pix-email-verify").disabled=busy||!sent||verified||!/^\d{6}$/.test($("pix-email-code").value.trim());
        $("pix-email-verify").hidden=!sent||verified;
        if(verified)setText("pix-email-status","E-mail verificado. Solicite seu QR Code PIX.");
        else if(!sent)setText("pix-email-status","");
    }
    async function pixEmailAction(action){
        if(busy||!needsPixEmail())return;
        const email=$("email").value.trim().toLowerCase();
        if(!$("email").reportValidity())return;
        if(action==="send"&&!captchaToken){showMessage("Conclua a verificação de segurança.",true);return;}
        if(action==="verify"&&(!pixEmail||pixEmail.email!==email||!/^\d{6}$/.test($("pix-email-code").value.trim())))return;
        const code=$("pix-email-code").value.trim(),token=action==="send"?pixRandom():pixEmail.token;
        freeze(true);clearMessage();
        try{
            let data;
            if(preview){data=action==="send"?{ok:true,id:crypto.randomUUID(),expires_ms:Date.now()+600000}:{ok:true,verified:code==="123456"};}
            else{
                const response=await fetch(API+"/checkout/pix-email-"+action,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(action==="send"?{email,token,stage:brStep,turnstile_token:captchaToken}:{email,token,id:pixEmail.id,code}),signal:AbortSignal.timeout(18000)});
                data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||"Não foi possível verificar o e-mail.");
            }
            if(action==="send"){
                pixEmail={email,token,id:data.id,expires_ms:data.expires_ms,verified:false};$("pix-email-code").value="";
                setText("pix-email-status",preview?"Simulação: use 123456.":"Código enviado! Confira sua caixa de entrada e spam.");
            }else{
                if(!data.verified)throw Error("Código incorreto.");
                pixEmail.verified=true;setText("pix-email-status","E-mail verificado. Solicite seu QR Code PIX.");
            }
        }catch(e){showMessage(e.message||"Tente novamente.",true);}
        finally{freeze(false);if(action==="send")resetCaptcha();updateTotal();}
    }
    const ORDER_STORAGE="pri-checkout-orders-v1";
    let orderAccess=null,orderTimer=0,orderEpoch=0;
    function orderRecords(){try{return JSON.parse(sessionStorage.getItem(ORDER_STORAGE))||{};}catch{return {};}}
    function saveOrder(record){
        if(preview)return;
        const records=orderRecords();
        for(const [id,r] of Object.entries(records))if(!r||Date.now()-r.created>7*86400000)delete records[id];
        records[record.request_id]=record;
        sessionStorage.setItem(ORDER_STORAGE,JSON.stringify(records));
    }
    function readOrder(id){
        const r=orderRecords()[id];
        return r&&r.request_id===id&&/^[a-f0-9-]{36}$/.test(id)&&/^[a-f0-9]{64}$/.test(r.token)&&["vip","premium"].includes(r.product)&&Date.now()-r.created<7*86400000?r:null;
    }
    function orderStop(){clearTimeout(orderTimer);orderTimer=0;orderEpoch++;}
    function orderLang(){return orderAccess?.method==="pix_br"||String(document.documentElement.lang||"").toLowerCase().startsWith("pt")?"pt":"es";}
    function orderShow(record){
        if(!dialog)makeDialog();
        orderStop();pixStop();orderAccess=record;
        product=record.product;method=record.method;done=true;dialog.dataset.product=product;
        const pt=orderLang()==="pt";dialog.lang=pt?"pt-BR":"es";
        previousFocus=document.activeElement;
        for(const id of ["plan-label","plans","region-label","regions","details","pix-live"])$(id).hidden=true;
        $("order-live").hidden=false;
        setText("title",(pt?"Pagamento — ":"Pago — ")+product.toUpperCase());
        setText("sub",pt?"Acesso por 30 dias":"Acceso por 30 días");
        setText("order-ref",(pt?"Pedido: ":"Pedido: ")+(record.reference||record.request_id));
        setText("order-state",pt?"Verificando pagamento":"Verificando pago");
        setText("order-info",pt?"Não pague novamente. Aguarde a confirmação.":"No vuelvas a pagar. Esperá la confirmación.");
        setText("order-copy",pt?"Copiar código":"Copiar código");
        setText("order-finish",pt?"Voltar ao catálogo":"Volver al catálogo");
        $("order-code").hidden=true;$("order-copy").hidden=true;$("order-finish").hidden=true;
        $("order-error").textContent="";
        if(!dialog.open)dialog.showModal();
        orderPoll();
    }
    async function orderPoll(){
        if(!dialog.open||!orderAccess)return;
        const epoch=orderEpoch,record=orderAccess,pt=orderLang()==="pt";
        let again=true;
        try{
            const r=await fetch(API+"/checkout/status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({request_id:record.request_id,token:record.token}),cache:"no-store",signal:AbortSignal.timeout(12000)});
            const d=await r.json();
            if(epoch!==orderEpoch||!dialog.open)return;
            if(!r.ok||!d.ok){
                if(r.status===404){setText("order-error",pt?"Não foi possível recuperar este pedido. Confira seu e-mail ou fale com o suporte.":"No se pudo recuperar este pedido. Revisá tu correo o contactá a soporte.");$("order-finish").hidden=false;again=false;return;}
                throw Error("retry");
            }
            $("order-error").textContent="";
            if(d.state==="approved"&&d.code){
                setText("order-state",pt?"Pagamento confirmado!":"¡Pago confirmado!");
                setText("order-info",d.email_sent?(pt?"O código também foi enviado ao seu e-mail. Guarde-o.":"También enviamos tu código por correo electrónico. Guardalo."):(pt?"Seu código está disponível. O envio por e-mail ainda está pendente.":"Tu código ya está disponible. El envío por correo todavía está pendiente."));
                setText("order-code",d.code);$("order-code").hidden=false;$("order-copy").hidden=false;$("order-finish").hidden=false;
                // Sigue comprobando el correo mientras el comprador ve el código.
                again=!d.email_sent;
            }else if(d.state==="review"||d.state==="rejected"){
                setText("order-state",pt?"Pedido em revisão":"Pedido en revisión");
                setText("order-info",pt?"Não faça outro pagamento. Fale com o suporte se já pagou.":"No realices otro pago. Si ya pagaste, contactá a soporte.");
                $("order-code").hidden=true;$("order-copy").hidden=true;$("order-finish").hidden=false;again=false;
            }else{
                setText("order-state",d.state==="approved_pending"?(pt?"Pagamento aprovado, preparando código":"Pago aprobado, preparando código"):(pt?"Aguardando confirmação":"Esperando confirmación del pago"));
                setText("order-info",pt?"Seu código aparecerá automaticamente após a confirmação. Não pague novamente.":"Tu código aparecerá automáticamente cuando se confirme el pago. No vuelvas a pagar.");
                $("order-code").hidden=true;$("order-copy").hidden=true;
            }
        }catch(e){
            if(epoch===orderEpoch)$("order-error").textContent=pt?"Reconectando…":"Reconectando…";
        }finally{
            if(again&&epoch===orderEpoch&&dialog.open)orderTimer=setTimeout(orderPoll,5000);
        }
    }
    function orderFinish(){
        // Se conserva la credencial en esta pestaña para poder volver al resultado mediante el retorno.
        orderStop();orderAccess=null;$("order-live").hidden=true;dialog.close();
        const u=new URL(location.href);if(u.searchParams.has("pri-order")){u.searchParams.delete("pri-order");history.replaceState(null,"",u.pathname+u.search+u.hash);}
    }
    function pixRandom(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");}
    function pixSave(){if(preview)return;try{if(pixOrder)sessionStorage.setItem(PIX_STORAGE,JSON.stringify(pixOrder));else sessionStorage.removeItem(PIX_STORAGE);}catch{}}
    function pixLoad(){try{const p=JSON.parse(sessionStorage.getItem(PIX_STORAGE));return p&&/^[a-f0-9]{64}$/.test(p.token)&&/^[a-f0-9-]{36}$/.test(p.request_id)&&["vip","premium"].includes(p.product)&&(!p.reference||p.reference==="PRI-MAN-"+p.request_id)?p:null;}catch{return null;}}
    function pixStop(){clearTimeout(pixPoll);clearInterval(pixTick);pixEpoch++;pixBusy=false;pixCurrent=null;}
    function pixShow(){
        region="br";method="pix_br";product=pixOrder.product;done=true;dialog.dataset.product=product;dialog.lang="pt-BR";
        setText("title","Pagamento PIX — "+product.toUpperCase());setText("sub","Compra única · 30 dias");$("close").setAttribute("aria-label","Fechar");
        for(const id of ["plan-label","plans","region-label","regions","details"])$(id).hidden=true;
        $("pix-live").hidden=false;
        $("pix-live-ref").textContent="Pedido: "+pixOrder.reference;
        $("pix-live-state").textContent="Aguardando seu código PIX";
        $("pix-live-info").textContent="PRISIONER0 está preparando seu QR Code. Aguarde aqui; ele aparecerá automaticamente.";
        $("pix-live-error").textContent="";
        for(const id of ["pix-live-qr","pix-live-copy","pix-live-paid","pix-live-retry","pix-live-finish","pix-live-code","pix-code-copy","pix-live-timer"])$(id).hidden=true;
        pixStop();pixRefresh();pixTick=setInterval(pixCountdown,250);
    }
    function pixReset(){
        pixStop();pixOrder=null;pixSave();
        $("pix-live").hidden=true;
        for(const id of ["plan-label","plans","region-label","regions","details"])$(id).hidden=false;
    }
    async function pixFetch(action){
        if(preview){
            if(action==="paid")return {...pixCurrent,state:"reported",payload:null,server_ms:Date.now()};
            if(action==="retry")return {...pixCurrent,state:"waiting",payload:null,had_qr:false,waiting_until_ms:Date.now()+600000,server_ms:Date.now()};
            return pixCurrent||{state:"waiting",product:pixOrder.product,amount_minor:pixOrder.amount_minor,server_ms:Date.now(),waiting_until_ms:Date.now()+600000};
        }
        const r=await fetch(API+"/checkout/pix-status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference:pixOrder.reference,token:pixOrder.token,action}),cache:"no-store",signal:AbortSignal.timeout(12000)});
        const d=await r.json();
        if(!r.ok||!d.ok)throw Error(d.error||"Não foi possível consultar o pedido.");
        return d;
    }
    async function pixRefresh(action="status"){
        if(!dialog.open||!pixOrder?.reference)return;
        if(pixBusy){if(action==="status")pixPoll=setTimeout(pixRefresh,1000);return;}
        clearTimeout(pixPoll);pixBusy=true;const gen=pixEpoch;
        for(const id of ["pix-live-paid","pix-live-retry"])$(id).disabled=true;
        try{
            const d=await pixFetch(action);
            if(gen!==pixEpoch||!dialog.open)return;
            pixCurrent=d;pixClock=d.server_ms;pixLocalClock=performance.now();
            $("pix-live-error").textContent="";pixRender(d);
        }catch(e){if(gen===pixEpoch){$("pix-live-error").textContent=e.message+" Reconectando…";}}
        finally{if(gen===pixEpoch){pixBusy=false;for(const id of ["pix-live-paid","pix-live-retry"])$(id).disabled=false;if(!["approved","cancelled"].includes(pixCurrent?.state)||pixCurrent?.state==="approved"&&!pixCurrent.code)pixPoll=setTimeout(pixRefresh,3000);}}
    }
    function pixCountdown(){
        if(!pixCurrent)return;
        const d=pixCurrent,now=pixClock+(performance.now()-pixLocalClock);
        const end=d.state==="qr"?d.expires_ms:d.state==="waiting"?d.waiting_until_ms:0;
        if(!end){$("pix-live-timer").hidden=true;return;}
        const remaining=Math.max(0,Math.ceil((end-now)/1000));
        $("pix-live-timer").hidden=false;
        $("pix-live-timer").textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");
        if(!remaining&&["waiting","qr"].includes(d.state)){
            $("pix-live-qr").hidden=true;$("pix-live-copy").hidden=true;
            setText("pix-live-state","Tempo encerrado");setText("pix-live-info","Verificando o estado do pedido…");
            if(!pixBusy&&!pixPoll)pixRefresh();
        }
    }
    function pixRender(d){
        const state=d.state;
        setText("pix-live-amount",new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((d.amount_minor||pixOrder.amount_minor)/100));
        const texts={waiting:["Aguardando seu código PIX","PRISIONER0 está preparando seu QR Code. Não feche esta janela; ele aparecerá automaticamente. O atendimento é manual."],
            qr:["Seu PIX está pronto!","Escaneie o QR Code ou copie o código PIX para pagar no seu banco."],
            reported:["Pagamento informado!","Estamos conferindo o dinheiro recebido. Não pague novamente. Seu código será enviado por e-mail após a confirmação."],
            expired:["Prazo encerrado","Se ainda não pagou, solicite um novo QR. Se já pagou, informe o pagamento — não pague outra vez."],
            cancelled:["Pedido cancelado","A solicitação foi encerrada. Volte ao checkout para tentar novamente."],
            approved:["Pagamento confirmado","Seu acesso foi aprovado. Confira seu e-mail. O código aparece aqui assim que a entrega for registrada."]};
        const t=texts[state]||["Consultando pedido","Aguarde."];
        setText("pix-live-state",t[0]);setText("pix-live-info",d.warning?"Pagamento não localizado. Se continuar informando pagamentos que não realizou, seu IP será bloqueado. Se você realmente pagou, fale com o suporte e envie o comprovante.":state==="approved"&&d.code?(d.email_sent?"Seu acesso está pronto. O código também foi enviado ao seu e-mail.":"Seu código está disponível aqui. O envio por e-mail ainda está pendente."):t[1]);
        const showQR=state==="qr"&&!!d.payload&&d.expires_ms>d.server_ms;
        $("pix-live-qr").hidden=!showQR;$("pix-live-copy").hidden=!showQR;
        if(showQR&&$("pix-live-qr").dataset.payload!==d.payload){
            setText("pix-live-copy","Copiar código PIX");
            try{drawPixQR($("pix-live-qr"),d.payload);$("pix-live-qr").dataset.payload=d.payload;}catch{ $("pix-live-qr").hidden=true;$("pix-live-error").textContent="Use PIX Copia e Cola.";}
        }
        $("pix-live-paid").hidden=!(showQR||(state==="expired"&&d.had_qr));
        $("pix-live-retry").hidden=state!=="expired";
        $("pix-live-finish").hidden=!(state==="cancelled"||state==="expired"||state==="approved"&&!!d.code);
        $("pix-live-code").hidden=!(state==="approved"&&d.code);
        $("pix-code-copy").hidden=!(state==="approved"&&d.code);
        if(d.code)$("pix-live-code").textContent=d.code;
        pixCountdown();
    }
    function drawPixQR(canvas,payload){
        const qr=new PriQRCode(-1,0);qr.addData(payload);qr.make();
        const n=qr.getModuleCount(),scale=6;
        canvas.width=canvas.height=(n+8)*scale;
        const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#000";
        for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
    }

    const tr = () => region === "br" ? portuguese : spanish;
    const $ = id => dialog.querySelector("#pri-" + id);
    function setText(id,value) { $(id).textContent = value; }
    function money(cents,currency) {
        if(!Number.isSafeInteger(cents))return "";
        return new Intl.NumberFormat("es-AR",{style:"currency",currency,currencyDisplay:"code",minimumFractionDigits:currency==="ARS"&&cents%100===0?0:2,maximumFractionDigits:2}).format(cents/100);
    }
    function price() {
        if(!config) return null;
        if(method==="pix_br"){const amount=config.pix?.[product+"_minor"];return amount>0?{provider:"pix",currency:"BRL",amount_minor:amount,allow_extra:false}:null;}
        const provider = method==="mp"||method==="transfer_ar"?"mercadopago":"paypal";
        return config.prices?.find(p=>p.provider===provider&&p.product===product)||null;
    }
    function extraAmount() {
        if($("extra-box").hidden||!$("extra").value.trim())return 0;
        const v=$("extra").value.trim().replace(",",".");
        if(!/^\d{1,7}(\.\d{1,2})?$/.test(v))return NaN;
        const [whole,frac=""]=v.split(".");
        return Number(whole)*100+Number((frac+"00").slice(0,2));
    }
    function available(m) {
        if(!config?.methods?.[m])return false;
        if(m==="pix_br")return brStep==="receipt"||Boolean(config.pix?.available&&config.pix?.[product+"_minor"]>0);
        const p=config.prices?.find(p=>p.product===product&&p.provider===(m==="mp"||m==="transfer_ar"?"mercadopago":"paypal"));
        return Boolean(p&&(m!=="pp_recurring"||p.recurring_available));
    }
    function makeDialog() {
        dialog=document.createElement("dialog");
        dialog.id="pri-checkout-dialog";dialog.setAttribute("aria-labelledby","pri-title");
        dialog.innerHTML=`
            <div class="pri-inner" id="pri-main">
                <header class="pri-head">
                    <div><h2 class="pri-title" id="pri-title"></h2><p class="pri-sub" id="pri-sub"></p></div>
                    <button type="button" class="pri-close" id="pri-close" aria-label="Cerrar">×</button>
                </header>
                <div class="pri-section" id="pri-plan-label"></div>
                <div class="pri-grid" id="pri-plans">
                    <button type="button" data-pri-plan="vip" class="pri-option"><strong><span class="pri-icon">👑</span>VIP</strong><small id="pri-vip-note"></small></button>
                    <button type="button" data-pri-plan="premium" class="pri-option"><strong><span class="pri-icon">💎</span>PREMIUM</strong><small id="pri-premium-note"></small></button>
                </div>
                <div class="pri-section" id="pri-region-label"></div>
                <div class="pri-grid" id="pri-regions">
                    <button type="button" class="pri-option" data-pri-region="ar"><strong><span class="pri-flag pri-flag-ar" aria-hidden="true"></span><span id="pri-ar-name"></span></strong><small id="pri-ar-note"></small><span class="pri-status" id="pri-ar-status"></span></button>
                    <button type="button" class="pri-option" data-pri-region="br"><strong><span class="pri-flag pri-flag-br" aria-hidden="true"></span><span id="pri-br-name"></span></strong><small id="pri-br-note"></small><span class="pri-status" id="pri-br-status"></span></button>
                    <button type="button" class="pri-option" data-pri-region="latam"><strong><span class="pri-icon">🌎</span><span id="pri-latam-name"></span></strong><small id="pri-latam-note"></small><span class="pri-status" id="pri-latam-status"></span></button>
                    <button type="button" class="pri-option" data-pri-region="intl"><strong><span class="pri-icon">🌐</span><span id="pri-intl-name"></span></strong><small id="pri-intl-note"></small><span class="pri-status" id="pri-intl-status"></span></button>
                </div>
                <div id="pri-details" class="pri-panel">
                    <h3 id="pri-method-title"></h3>
                    <div class="pri-preview" id="pri-preview" hidden></div>
                    <div class="pri-methods" id="pri-methods"></div>
                    <p id="pri-method-note"></p>
                    <div id="pri-hours" class="pri-note" hidden></div>
                    <div id="pri-bank" hidden>
                        <p id="pri-transfer-note"></p><div class="pri-alias"><strong id="pri-alias"></strong><button class="pri-copy" type="button" id="pri-copy"></button></div>
                    </div>
                    <button class="pri-copy" type="button" id="pri-go-intl" hidden></button>
                    <a class="pri-discord" id="pri-discord" href="https://discord.gg/BS7uRGx62m" target="_blank" rel="noopener noreferrer" hidden></a>
                    <button class="pri-step" type="button" id="pri-pix-qr" hidden>1. Verificar e-mail e solicitar QR Code PIX</button>
                    <form id="pri-form" hidden>
                        <label class="pri-field" id="pri-pix-ref-box" hidden><span>Número do pedido (se solicitou o QR pelo formulário)</span><input id="pri-pix-reference" type="text" maxlength="44" placeholder="PRI-MAN-..." autocomplete="off"></label>
                        <label class="pri-field"><span id="pri-email-label"></span><input id="pri-email" type="email" maxlength="254" autocomplete="email" required placeholder="correo@ejemplo.com"></label>
                        <label class="pri-field" id="pri-confirm-box"><span id="pri-confirm-label"></span><input id="pri-confirm" type="email" maxlength="254" autocomplete="off" required placeholder="correo@ejemplo.com"></label>
                        <p class="pri-note" id="pri-email-note"></p>
                        <div id="pri-pix-email-box" hidden>
                            <button class="pri-copy" type="button" id="pri-pix-email-send">Enviar código por e-mail</button>
                            <label class="pri-field" id="pri-pix-email-code-box" hidden><span>Código de 6 dígitos</span><input id="pri-pix-email-code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000"></label>
                            <button class="pri-copy" type="button" id="pri-pix-email-verify" hidden>Verificar e-mail</button>
                            <p class="pri-note" role="status" aria-live="polite" id="pri-pix-email-status"></p>
                        </div>
                        <label class="pri-field" id="pri-extra-box" hidden><span id="pri-extra-label"></span><input id="pri-extra" type="text" inputmode="decimal" maxlength="10" placeholder="0"></label>
                        <div id="pri-receipt-box" hidden>
                            <label class="pri-field"><span id="pri-op-label"></span><input id="pri-op" type="text" maxlength="120" autocomplete="off"></label>
                            <label class="pri-field"><span id="pri-receipt-label"></span><input id="pri-receipt" type="file" accept="image/png,image/jpeg,application/pdf"></label>
                        </div>
                        <div class="pri-total" id="pri-total-box"><span id="pri-total-label"></span><strong id="pri-total"></strong></div>
                        <label class="pri-consent"><input id="pri-accept" type="checkbox" required><span id="pri-consent"></span></label>
                        <p class="pri-note" id="pri-privacy"></p>
                        <div class="pri-captcha" id="pri-captcha"></div>
                        <p class="pri-note" id="pri-captcha-status" role="status" aria-live="polite" hidden></p>
                        <button class="pri-copy" type="button" id="pri-captcha-retry" hidden></button>
                        <button type="submit" class="pri-submit" id="pri-submit" disabled></button>
                    </form>
                    <div id="pri-message" class="pri-message" role="status" aria-live="polite" hidden></div>
                    <div id="pri-result" class="pri-result" role="status" hidden></div>
                    <button class="pri-step" type="button" id="pri-pix-proof" hidden>2. Já paguei — enviar comprovante</button>
                </div>
                <section class="pri-pix-live" id="pri-pix-live" hidden>
                    <p class="pri-note" id="pri-pix-live-ref"></p>
                    <strong class="pri-pix-amount" id="pri-pix-live-amount"></strong>
                    <h3 id="pri-pix-live-state" aria-live="polite"></h3>
                    <p id="pri-pix-live-info"></p>
                    <strong id="pri-pix-live-timer" class="pri-pix-timer" hidden></strong>
                    <canvas id="pri-pix-live-qr" aria-label="QR Code PIX" hidden></canvas>
                    <button type="button" class="pri-submit" id="pri-pix-live-copy" hidden>Copiar código PIX</button>
                    <button type="button" class="pri-copy" id="pri-pix-live-paid" hidden>Já fiz o pagamento</button>
                    <button type="button" class="pri-submit" id="pri-pix-live-retry" hidden>Solicitar novo QR Code</button>
                    <div id="pri-pix-live-code" class="pri-pix-code" hidden></div>
                    <button type="button" class="pri-copy" id="pri-pix-code-copy" hidden>Copiar código de acesso</button>
                    <button type="button" class="pri-copy" id="pri-pix-live-finish" hidden>Voltar ao checkout</button>
                    <p id="pri-pix-live-error" class="pri-message" role="status"></p>
                </section>
                <section class="pri-pix-live" id="pri-order-live" hidden>
                    <p class="pri-note" id="pri-order-ref"></p>
                    <h3 id="pri-order-state" aria-live="polite"></h3>
                    <p id="pri-order-info"></p>
                    <div id="pri-order-code" class="pri-pix-code" hidden></div>
                    <button type="button" class="pri-submit" id="pri-order-copy" hidden>Copiar código</button>
                    <button type="button" class="pri-copy" id="pri-order-finish" hidden>Volver al catálogo</button>
                    <p id="pri-order-error" class="pri-message" role="status"></p>
                </section>
            </div>
            <section class="pri-inner" id="pri-terms" hidden>
                <header class="pri-head">
                    <div><h2 class="pri-title" id="pri-terms-title" tabindex="-1"></h2><p class="pri-sub" id="pri-terms-sub"></p></div>
                </header>
                <div class="pri-panel" style="border-color:var(--pri-accent)">
                    <ul id="pri-terms-list" style="margin:0;padding-left:20px;font-size:15px;line-height:1.55"></ul>
                </div>
                <p class="pri-note" id="pri-terms-count" role="status" aria-live="polite"></p>
                <label class="pri-consent" style="font-size:14px">
                    <input id="pri-terms-accept" type="checkbox" disabled><span id="pri-terms-accept-label"></span>
                </label>
                <button type="button" class="pri-submit" id="pri-terms-continue" disabled></button>
                <button type="button" class="pri-copy" id="pri-terms-back" style="margin-top:10px"></button>
            </section>`;
        document.body.appendChild(dialog);
        $("close").addEventListener("click",()=>{if(!busy)dialog.close();});
        dialog.addEventListener("cancel",e=>{if(busy){e.preventDefault();return;}if(termsDeadline){e.preventDefault();closeTerms();}});
        dialog.addEventListener("close",()=>{orderStop();pixStop();closeTerms(false);resetCaptcha(true);previousFocus?.focus();});
        $("order-copy").addEventListener("click",async()=>{const v=$("order-code");try{await navigator.clipboard.writeText(v.textContent);setText("order-copy","Código copiado!");}catch{const range=document.createRange();range.selectNodeContents(v);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);}});
        $("order-finish").addEventListener("click",orderFinish);
        dialog.addEventListener("click",e=>{
            if(busy||done)return;
            const p=e.target.closest("[data-pri-plan]"),r=e.target.closest("[data-pri-region]");
            if(p){if(product!==p.dataset.priPlan){brReference="";$("pix-reference").value="";}product=p.dataset.priPlan;render();}
            if(r){region=r.dataset.priRegion;method=region==="ar"?"mp":region==="br"?"pix_br":region==="intl"?"pp_once":"none";render();}
        });
        $("go-intl").addEventListener("click",()=>{region="intl";method="pp_once";render();});
        $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(config.bank_alias);setText("copy",tr().copied);}catch{const range=document.createRange();range.selectNodeContents($("alias"));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);}});
        $("extra").addEventListener("input",()=>{updateTotal();$("accept").checked=false;});
        $("form").addEventListener("submit",submit);
        $("email").addEventListener("input",()=>{if(pixEmail&&pixEmail.email!==$("email").value.trim().toLowerCase()){pixEmail=null;$("pix-email-code").value="";}updateTotal();});
        $("pix-email-code").addEventListener("input",()=>{$("pix-email-code").value=$("pix-email-code").value.replace(/[^0-9]/g,"");updateTotal();});
        $("pix-email-send").addEventListener("click",()=>pixEmailAction("send"));
        $("pix-email-verify").addEventListener("click",()=>pixEmailAction("verify"));
        $("terms-back").addEventListener("click",()=>closeTerms());
        $("terms-accept").addEventListener("change",updateTerms);
        $("terms-continue").addEventListener("click",confirmTerms);
        $("captcha-retry").addEventListener("click",()=>{if(!busy){resetCaptcha(true);ensureCaptcha();}});
        $("pix-live-copy").addEventListener("click",async()=>{
            if(!pixCurrent?.payload||pixCurrent.state!=="qr"||pixClock+performance.now()-pixLocalClock>=pixCurrent.expires_ms)return;
            try{await navigator.clipboard.writeText(pixCurrent.payload);setText("pix-live-copy","Código copiado!");}
            catch{const field=document.createElement("textarea");field.value=pixCurrent.payload;$("pix-live").append(field);field.select();if(document.execCommand("copy")){field.remove();setText("pix-live-copy","Código copiado!");}}
        });
        $("pix-code-copy").addEventListener("click",async()=>{const v=$("pix-live-code");try{await navigator.clipboard.writeText(v.textContent);setText("pix-code-copy","Código copiado!");}catch{const range=document.createRange();range.selectNodeContents(v);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);}});
        $("pix-live-paid").addEventListener("click",()=>{if(confirm("Você realmente efetuou o PIX? Só informe o pagamento se transferiu o dinheiro. Avisos falsos repetidos podem resultar no bloqueio do seu IP."))pixRefresh("paid");});
        $("pix-live-retry").addEventListener("click",()=>{if(confirm("Confirma que NÃO pagou o QR anterior?"))pixRefresh("retry");});
        $("pix-live-finish").addEventListener("click",()=>{if(pixCurrent?.state==="expired"&&!confirm("Se já pagou, informe o pagamento antes de sair. Confirma que não pagou?"))return;pixReset();dialog.close();});
        $("pix-qr").addEventListener("click",()=>setPixStep("qr"));
        $("pix-proof").addEventListener("click",()=>setPixStep("receipt"));
    }
    function setPixStep(step){
        if(busy||region!=="br")return;
        brStep=step;done=false;requestId=crypto.randomUUID();signature="";
        $("form").reset();$("pix-reference").value=brReference;
        $("result").hidden=true;resetCaptcha(true);render();
        if(step==="receipt")$("form").scrollIntoView({block:"nearest",behavior:"smooth"});

    }
    function status(id,enabled,soon=false,manual=false) {
        const el=$(id+"-status"),l=tr();
        el.textContent=soon?l.soon:enabled?(manual?l.manual:l.active):l.off;
        el.dataset.state=soon?"soon":enabled?"on":"off";
    }
    function render() {
        const l=tr();dialog.dataset.product=product;dialog.lang=region==="br"?"pt-BR":"es";
        setText("title",l.title);setText("sub",l.sub);$("close").setAttribute("aria-label",l.close);
        setText("plan-label",l.plan);setText("region-label",l.region);setText("vip-note",l.vip);setText("premium-note",l.premium);
        for(const b of dialog.querySelectorAll("[data-pri-plan]"))b.setAttribute("aria-pressed",String(b.dataset.priPlan===product));
        for(const b of dialog.querySelectorAll("[data-pri-region]"))b.setAttribute("aria-pressed",String(b.dataset.priRegion===region));
        for(const [id,name,note] of [["ar",l.ar,l.argSub],["br",l.br,l.brSub],["latam",l.latam,l.latSub],["intl",l.intl,l.intSub]]){setText(id+"-name",name);setText(id+"-note",note);}
        $("preview").hidden=!preview;setText("preview",region==="br"?"MODO DE TESTE LOCAL — nenhum pagamento, e-mail ou código real será gerado. Valores ilustrativos.":"MODO DE PRUEBA LOCAL — no se generarán pagos, correos ni códigos reales. Precios ilustrativos.");
        status("ar",available("mp")||available("transfer_ar"));status("br",available("pix_br"),false,true);status("latam",false,true);status("intl",available("pp_once")||available("pp_recurring"));
        const choices=region==="ar"?[["mp",l.mp],["transfer_ar",l.transfer]]:region==="intl"?[["pp_once",l.ppOnce],["pp_recurring",l.ppRecurring]]:region==="br"?[["pix_br","PIX — "+l.manual]]:[];
        if(!choices.some(([m])=>m===method))method=choices[0]?.[0]||"none";
        $("methods").replaceChildren();
        for(const [value,text] of choices) {
            const label=document.createElement("label"),input=document.createElement("input"),span=document.createElement("span");
            input.type="radio";input.name="pri-method";input.value=value;input.checked=value===method;input.disabled=false;
            span.textContent=text;label.append(input,span);$("methods").append(label);
            input.addEventListener("change",()=>{method=value;render();});
        }
        setText("method-title",region==="ar"?l.ar:region==="br"?l.br:region==="intl"?l.intl:l.latam);
        const manual=method==="transfer_ar"||method==="pix_br",ar=method==="transfer_ar",br=region==="br",proof=br&&brStep==="receipt",needsReceipt=ar||proof,recurring=method==="mp"||method==="pp_recurring";
        setText("method-note",br?(proof?"Depois de pagar o QR recebido, informe novamente seu e-mail, o número da operação e anexe o comprovante. Se recebeu o QR pelo Discord, o número do pedido é opcional.":"Solicite um QR individual. Ele aparecerá nesta janela assim que PRISIONER0 o gerar. Não feche a página."):region==="intl"?l.ppNote:region==="latam"?l.latNote:ar?"Compra única de 30 días. Transferí el importe al alias y enviá el comprobante.": "Cobro cada 30 días hasta que canceles. Si cancelás, conservás el tiempo ya pagado.");
        $("hours").hidden=!manual;setText("hours",br?((config?.pix?.available?"PIX disponível agora. ":"PIX temporariamente indisponível. ")+"Atendimento manual das 11h às 02h (horário de Brasília)."):l.hours);
        $("bank").hidden=!ar||!available(method);setText("transfer-note",l.transferHelp);setText("alias",config?.bank_alias||"");setText("copy",l.copy);
        $("discord").hidden=!(manual||region==="latam"||!available(method));setText("discord",l.discord);
        $("go-intl").hidden=region!=="latam";setText("go-intl",l.goIntl);
        $("form").hidden=!available(method)||region==="latam"||done;
        $("pix-qr").hidden=!br;$("pix-proof").hidden=!br;
        $("pix-qr").setAttribute("aria-pressed",String(br&&brStep==="qr"));$("pix-proof").setAttribute("aria-pressed",String(proof));
        $("pix-ref-box").hidden=!proof;$("pix-reference").disabled=!proof;
        if(proof&&brReference&&!$("pix-reference").value)$("pix-reference").value=brReference;
        setText("email-label",l.email);setText("confirm-label",l.confirm);setText("email-note",needsPixEmail()?"Primeiro, confirme seu e-mail com o código de 6 dígitos que você receberá. Depois, solicite seu QR Code PIX. Assim que o pagamento for confirmado, seu código de acesso aparecerá na tela e também será enviado ao e-mail verificado.":l.emailNote);
        $("email").placeholder=br?"seu@email.com":"correo@ejemplo.com";$("confirm").placeholder=$("email").placeholder;
        $("extra-box").hidden=!price()?.allow_extra;
        setText("extra-label",l.extra+(price()?" ("+price().currency+")":""));
        $("extra").disabled=$("extra-box").hidden;
        $("receipt-box").hidden=!needsReceipt;$("receipt").required=needsReceipt;$("op").required=needsReceipt;
        $("receipt").disabled=!needsReceipt;$("op").disabled=!needsReceipt;setText("receipt-label",l.receipt);setText("op-label",l.operation);
        $("total-box").hidden=!price();setText("total-label",l.total);
        setText("privacy",l.privacy);setText("consent",manual?l.acceptManual:recurring?l.acceptRecurring:l.acceptOnce);
        $("accept").checked=false;setText("submit",proof?"Enviar comprovante":ar?"Enviar comprobante":method==="pix_br"?"Solicitar QR Code PIX":l.submit);updateTotal();clearMessage();
        setText("captcha-retry",region==="br"?"Tentar novamente":"Reintentar verificación");
        if(!$("form").hidden)ensureCaptcha();
        if(config&&!available(method)&&region!=="latam")showMessage(l.unavailable);
        if(!config)showMessage(l.missing);
    }
    function updateTotal() {
        const p=price(),extra=extraAmount();setText("total",p&&Number.isSafeInteger(extra)?money(p.amount_minor+extra,p.currency):"—");
        $("submit").disabled=busy||!captchaToken||!available(method)||!Number.isSafeInteger(extra)||(needsPixEmail()&&!verifiedPixEmail());
        updatePixEmail();
    }
    function clearMessage(){$("message").hidden=true;}
    function showMessage(message,error=false){$("message").hidden=false;$("message").dataset.error=String(error);setText("message",message);}
    function captchaStatus(message="",retry=false){
        setText("captcha-status",message);
        $("captcha-status").hidden=!message;
        $("captcha-retry").hidden=!retry;
    }
    function captchaError(code){
        captchaToken="";updateTotal();
        const detail=/^\d{6}$/.test(String(code))?" ("+code+")":"";
        captchaStatus((region==="br"?"Não foi possível completar a verificação de segurança.":"No se pudo completar la verificación de seguridad.")+detail,true);
    }
    function resetCaptcha(remove=false){
        captchaToken=preview?"preview-only":"";
        if(remove){
            captchaGeneration++;
            if(widget!==undefined&&window.turnstile){try{window.turnstile.remove(widget);}catch{}}
            widget=undefined;
            if(dialog){$("captcha").replaceChildren();captchaStatus();}
        }else if(widget!==undefined&&window.turnstile){
            try{window.turnstile.reset(widget);}catch{resetCaptcha(true);ensureCaptcha();}
        }else if(dialog?.open){ensureCaptcha();}
        if(dialog)updateTotal();
    }
    function loadCaptcha(){
        if(loadingCaptcha)return loadingCaptcha;
        if(typeof window.turnstile?.render==="function"&&typeof window.turnstile?.reset==="function")return Promise.resolve();
        loadingCaptcha=new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            let settled=false;
            const finish=(error)=>{
                if(settled)return;
                settled=true;clearTimeout(timer);
                delete window.priCheckoutTurnstileLoaded;
                if(error){script.remove();reject(error);}else resolve();
            };
            const timer=setTimeout(()=>finish(Error("Turnstile timeout")),20000);
            window.priCheckoutTurnstileLoaded=()=>{
                if(typeof window.turnstile?.render!=="function")finish(Error("Turnstile API unavailable"));
                else finish();
            };
            script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=priCheckoutTurnstileLoaded&render=explicit";
            script.async=true;
            script.onerror=()=>finish(Error("Turnstile script unavailable"));
            document.head.append(script);
        }).catch(error=>{loadingCaptcha=null;throw error;});
        return loadingCaptcha;
    }
    function ensureCaptcha(){
        if(preview||widget!==undefined||!config?.site_key||!dialog.open||$("form").hidden)return;
        const generation=captchaGeneration;
        captchaStatus(region==="br"?"Carregando verificação de segurança…":"Cargando verificación de seguridad…");
        loadCaptcha().then(()=>{
            if(generation!==captchaGeneration||widget!==undefined||!dialog.open||$("form").hidden)return;
            const current=()=>generation===captchaGeneration&&dialog.open;
            widget=window.turnstile.render("#pri-captcha",{sitekey:config.site_key,action:"checkout",theme:"dark",
                size:$("captcha").clientWidth<300?"compact":"normal",appearance:"always",
                callback:t=>{if(current()){captchaToken=t;captchaStatus();updateTotal();}},
                "expired-callback":()=>{if(current()){captchaToken="";updateTotal();captchaStatus(tr().verify,true);}},
                "error-callback":code=>{if(current())captchaError(code);return true;},
                "timeout-callback":()=>{if(current())captchaError();}
            });
            if(!captchaToken&&$("captcha-retry").hidden)captchaStatus(tr().verify);
            setTimeout(()=>{if(current()&&!captchaToken&&$("captcha-retry").hidden)captchaStatus(tr().verify,true);},10000);
        }).catch(error=>{
            console.warn("[PRISIONER0] Turnstile:",error.message);
            if(generation===captchaGeneration&&dialog.open&&!$("form").hidden)captchaError();
        });
    }
    async function open(initial){
        if(!dialog)makeDialog();
        if(dialog.open)return;
        const returned=preview?null:readOrder(new URL(location.href).searchParams.get("pri-order"));
        if(returned){orderShow(returned);return;}
        $("order-live").hidden=true;orderStop();
        const saved=preview?null:pixLoad();
        if(saved?.reference){pixOrder=saved;previousFocus=document.activeElement;dialog.showModal();pixShow();return;}
        pixStop();$("pix-live").hidden=true;for(const id of ["plan-label","plans","region-label","regions","details"])$(id).hidden=false;
        previousFocus=document.activeElement;product=initial;region="ar";method="mp";brStep="qr";brReference="";busy=false;done=false;requestId=crypto.randomUUID();signature="";
        pixEmail=null;$("form").reset();$("result").hidden=true;$("result").replaceChildren();config=null;
        if(preview){config=previewConfig;captchaToken="preview-only";dialog.showModal();render();return;}
        dialog.showModal();render();showMessage("Cargando métodos de pago…");
        try{
            const r=await fetch(API+"/checkout/options",{cache:"no-store"}),d=await r.json();
            if(!r.ok||!d.ok)throw Error("No disponible");config=d;render();
        }catch{render();}
    }
    async function toBase64(file) {
        const bytes=new Uint8Array(await file.arrayBuffer());
        let binary="";for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
        return btoa(binary);
    }
    function freeze(state){
        busy=state;
        $("close").disabled=state;
        for(const el of dialog.querySelectorAll("[data-pri-plan],[data-pri-region],#pri-methods input,#pri-form input,#pri-go-intl,#pri-pix-qr,#pri-pix-proof"))el.disabled=state;
        if(!state){const needsReceipt=method==="transfer_ar"||(method==="pix_br"&&brStep==="receipt");$("receipt").disabled=!needsReceipt;$("op").disabled=!needsReceipt;$("pix-reference").disabled=!(method==="pix_br"&&brStep==="receipt");$("extra").disabled=$("extra-box").hidden;
            for(const el of $("methods").querySelectorAll("input"))el.disabled=false;}
        updateTotal();
    }
    function termsText(){
        const name=product==="vip"?"VIP":"PREMIUM";
        return region==="br" ? {
            title:"Antes de continuar: regras do código "+name,
            sub:"Leia com atenção para não perder seu acesso.",
            items:[
                "O código é válido por 30 dias a partir da emissão.",
                "Você tem 2 ativações no total e 1 troca de dispositivo. Cada site pode consumir uma ativação, mesmo no mesmo aparelho.",
                "Evite sair da conta após ativar o código. Encerrar a sessão não devolve ativações nem libera outra troca.",
                "Não apague cookies ou dados dos sites, nem reinstale o navegador, formate ou restaure o aparelho. Isso pode apagar sua sessão e consumir uma nova ativação.",
                "Use sempre o mesmo navegador e perfil. Evite a navegação anônima.",
                "Não compartilhe seu código. Guarde o e-mail e, se precisar de ajuda, entre em contato pelo Discord."
            ],
            accept:"Li, entendi e aceito as condições de uso do código.",
            wait:n=>"Leia as orientações. Você poderá aceitar em "+n+" s.",
            ready:"Você já pode aceitar as condições.",
            next:method==="pix_br"?"Confirmar e continuar":"Continuar para o pagamento",
            back:"Voltar"
        } : {
            title:"Antes de continuar: reglas del código "+name,
            sub:"Leé con atención para no perder tu acceso.",
            items:[
                "El código tiene una duración de 30 días desde su emisión.",
                "Tenés 2 activaciones en total y 1 cambio de dispositivo. Cada web puede consumir una activación, incluso desde el mismo equipo.",
                "Evitá cerrar sesión después de activar el código. Cerrar sesión no recupera usos ni habilita otro cambio.",
                "No borres las cookies ni los datos de las webs, ni reinstales el navegador, formatees o restaures de fábrica el dispositivo. Podés perder la sesión y consumir otra activación.",
                "Usá siempre el mismo navegador y perfil. Evitá el modo incógnito.",
                "No compartas tu código. Guardá el correo y, si necesitás ayuda, contactanos por Discord."
            ],
            accept:"He leído, entendido y acepto las condiciones de uso del código.",
            wait:n=>"Leé las indicaciones. Podrás aceptar en "+n+" s.",
            ready:"Ya podés aceptar las condiciones.",
            next:method==="transfer_ar"?"Confirmar y continuar":"Continuar al pago",
            back:"Volver"
        };
    }
    function reviewTerms(){
        if(termsDeadline||busy||done)return;
        const l=termsText();
        termsScroll=dialog.scrollTop;
        setText("terms-title",l.title);setText("terms-sub",l.sub);
        const list=$("terms-list");list.replaceChildren();
        for(const item of l.items){const li=document.createElement("li");li.textContent=item;li.style.marginBottom="9px";list.append(li);}
        setText("terms-accept-label",l.accept);setText("terms-continue",l.next);setText("terms-back",l.back);
        $("terms-accept").checked=false;$("terms-accept").disabled=true;$("terms-continue").disabled=true;
        $("main").hidden=true;$("terms").hidden=false;
        dialog.setAttribute("aria-labelledby","pri-terms-title");
        dialog.scrollTop=0;$("terms-title").focus({preventScroll:true});
        termsDeadline=performance.now()+3000;
        updateTerms();
        termsTimer=setInterval(updateTerms,100);
    }
    function updateTerms(){
        if(!termsDeadline)return;
        const remaining=Math.max(0,Math.ceil((termsDeadline-performance.now())/1000));
        const l=termsText(),message=remaining?l.wait(remaining):l.ready;
        if($("terms-count").textContent!==message)setText("terms-count",message);
        $("terms-accept").disabled=remaining>0;
        $("terms-continue").disabled=remaining>0||!$("terms-accept").checked;
        if(!remaining){clearInterval(termsTimer);termsTimer=undefined;}
    }
    function closeTerms(focus=true){
        if(!termsDeadline)return;
        clearInterval(termsTimer);termsTimer=undefined;termsDeadline=0;
        $("terms-accept").checked=false;$("terms-accept").disabled=true;$("terms-continue").disabled=true;
        $("terms").hidden=true;$("main").hidden=false;
        dialog.setAttribute("aria-labelledby","pri-title");
        dialog.scrollTop=termsScroll;
        if(focus)$("submit").focus({preventScroll:true});
    }
    function confirmTerms(){
        if(!termsDeadline||performance.now()<termsDeadline||$("terms-accept").disabled||!$("terms-accept").checked)return;
        closeTerms(false);
        submit(null,true);
    }
    async function submit(e,termsConfirmed=false){
        e?.preventDefault();if(busy||done||termsDeadline||!available(method))return;
        if(termsConfirmed&&!$("form").reportValidity())return;const l=tr(),email=$("email").value.trim(),confirm=needsPixEmail()?email:$("confirm").value.trim(),p=price(),extra=extraAmount();
        if(needsPixEmail()&&!verifiedPixEmail()){showMessage("Verifique seu e-mail antes de solicitar PIX.",true);return;}
        if(email.toLowerCase()!==confirm.toLowerCase()){showMessage(l.verifyMail,true);return;}
        if(!captchaToken){showMessage(l.verify,true);return;}
        const ar=method==="transfer_ar",manual=ar||method==="pix_br",pixProof=method==="pix_br"&&brStep==="receipt",needsReceipt=ar||pixProof,file=$("receipt").files[0];
        if(needsReceipt&&(!file||file.size>MAX_RECEIPT||!["image/png","image/jpeg","application/pdf"].includes(file.type))){showMessage(l.fileError,true);return;}
        if(!Number.isSafeInteger(extra)||extra<0||!$("accept").checked)return;
        if(!termsConfirmed){reviewTerms();return;}
        const fingerprint=JSON.stringify([product,method,email,extra,p?.amount_minor,needsReceipt?$("op").value.trim():null,needsReceipt?file?.name:null,needsReceipt?file?.size:null,needsReceipt?file?.lastModified:null,pixProof?$("pix-reference").value.trim():null]);
        if(signature&&signature!==fingerprint)requestId=crypto.randomUUID();
        signature=fingerprint;
        const body={product,method,email,email_confirmation:confirm,request_id:requestId,extra_amount_minor:extra,expected_amount_minor:p?.amount_minor??null,recurring:method==="mp"||method==="pp_recurring",accept:$("accept").checked,turnstile_token:captchaToken};
        if(!Number.isSafeInteger(extra)||extra<0||!body.accept)return;
        freeze(true);showMessage(l.waiting);
        try{
            if(needsReceipt){body.transaction_reference=$("op").value.trim();body.receipt_type=file.type;if(!preview)body.receipt_base64=await toBase64(file);}
            if(method==="pix_br"){if(needsPixEmail()){body.pix_email_id=pixEmail.id;body.pix_email_token=pixEmail.token;}body.pix_stage=brStep;body.pix_reference=pixProof?$("pix-reference").value.trim():"";
                if(!pixProof){
                    const existing=pixLoad();
                    if(existing&&!existing.reference&&existing.product===product&&existing.email===email.toLowerCase()&&existing.amount_minor===p.amount_minor)requestId=existing.request_id;
                    pixOrder={token:existing?.request_id===requestId?existing.token:pixRandom(),product,email:email.toLowerCase(),request_id:requestId,amount_minor:p.amount_minor};
                    body.request_id=requestId;body.pix_live=true;body.pix_token=pixOrder.token;pixSave();
                }
            }
            const canDisplay=!(method==="pix_br"&&!pixProof)&&!(pixProof&&body.pix_reference);
            let record=null;
            if(!preview&&canDisplay){
                record=readOrder(body.request_id)||{request_id:body.request_id,token:pixRandom(),product,method,created:Date.now()};
                body.checkout_token=record.token;
                // A blocked storage must not disclose a token via URL. Payment can still use the email-only fallback.
                try{saveOrder(record);}catch{record=null;delete body.checkout_token;}
            }
            let d;
            if(preview){
                if(!manual){showMessage(region==="br"?"Simulação concluída. Nenhum pagamento foi iniciado.":"Simulación completada. No se inició ningún cobro.");return;}
                d={ok:true,manual:true,pix_live:body.pix_live,reference:body.pix_reference||"PRI-MAN-"+requestId,notification_accepted:true};
            }else{
                const r=await fetch(API+"/checkout/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
                d=await r.json();
                if(!r.ok||!d.ok)throw Error(region==="br"?(d.error||"Não foi possível enviar a solicitação. Confira os dados e tente novamente."):(d.error||"No se pudo continuar."));
            }
            if(manual&&method==="pix_br"&&!pixProof&&d.pix_live){
                pixOrder.reference=d.reference;delete pixOrder.email;pixSave();pixShow();return;
            }
            if(record){
                record.reference=d.reference||null;record.started=true;
                try{saveOrder(record);}catch{}
                if(manual){
                    const u=new URL(location.href);u.searchParams.set("pri-order",record.request_id);history.replaceState(null,"",u.pathname+u.search+u.hash);
                    orderShow(record);return;
                }
            }
            if(manual){
                done=true;$("form").hidden=true;clearMessage();const container=$("result");container.replaceChildren();
                const title=document.createElement("strong"),ref=document.createElement("p"),info=document.createElement("p");
                title.textContent=preview?"SIMULACIÓN / SIMULAÇÃO":pixProof?"Comprovante registrado":l.accepted;ref.textContent=l.ref+": "+d.reference;
                if(method==="pix_br"&&!pixProof)brReference=d.reference;
                info.textContent=preview?(region==="br"?"Teste concluído. Nenhum e-mail, pagamento ou código real foi gerado.":"Prueba completada. No se envió correo ni se generó ningún código."):(d.notification_accepted?(pixProof?"Aguarde a confirmação do pagamento. O código será enviado para seu e-mail.":region==="br"?"Aguarde nosso contato para receber o QR. Depois de pagar, selecione a opção abaixo para enviar o comprovante.":l.success):l.mailFail);
                container.append(title,ref,info);
                if(region==="br"&&!pixProof&&!d.notification_accepted){const p=document.createElement("p");p.textContent=l.success;container.append(p);}
                container.hidden=false;
            }else{
                const u=new URL(d.checkout_url),allowed=method==="mp"?["www.mercadopago.com.ar"]:["www.paypal.com","paypal.com"];
                if(u.protocol!=="https:"||!allowed.includes(u.hostname)||u.username||u.password)throw Error("Enlace de pago inválido.");
                location.assign(u.href);return;
            }
        }catch(err){showMessage(err.message||l.missing,true);}
        finally{freeze(false);if(!done)resetCaptcha();else resetCaptcha(true);}
    }
    function resumeReturnedOrder(){
        if(preview)return;
        const id=new URL(location.href).searchParams.get("pri-order");
        if(!id)return;
        const r=readOrder(id);
        if(r){orderShow(r);return;}
        if(!dialog)makeDialog();
        orderAccess=null;done=true;dialog.dataset.product="vip";
        for(const part of ["plan-label","plans","region-label","regions","details","pix-live"])$(part).hidden=true;
        $("order-live").hidden=false;
        setText("title","Estado de tu pago");
        setText("sub","");
        setText("order-ref","Pedido: "+id.replace(/[^a-z0-9-]/gi,"").slice(0,36));
        setText("order-state","No se pudo recuperar la sesión de compra");
        setText("order-info","Volvé a la pestaña o navegador donde comenzaste la compra, o revisá tu correo. No vuelvas a pagar.");
        $("order-code").hidden=true;$("order-copy").hidden=true;$("order-finish").hidden=false;
        setText("order-finish","Volver al catálogo");
        if(!dialog.open)dialog.showModal();
    }
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",resumeReturnedOrder,{once:true});else resumeReturnedOrder();
    document.addEventListener("click",function(e){
        const button=e.target.closest("[data-pri-checkout]");
        if(!button)return;
        e.preventDefault();
        const type=button.dataset.priCheckout==="premium"?"premium":"vip";
        open(type);
    });
})();
