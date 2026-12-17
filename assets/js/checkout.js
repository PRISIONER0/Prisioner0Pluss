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
    const previewConfig = {ok:true,enabled:true,site_key:null,bank_alias:"prisioner0",methods:{mp:true,transfer_ar:true,pix_br:true,pp_once:true,pp_recurring:true},prices:[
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
    const tr = () => region === "br" ? portuguese : spanish;
    const $ = id => dialog.querySelector("#pri-" + id);
    function setText(id,value) { $(id).textContent = value; }
    function money(cents,currency) {
        if(!Number.isSafeInteger(cents))return "";
        return new Intl.NumberFormat("es-AR",{style:"currency",currency,currencyDisplay:"code",minimumFractionDigits:currency==="ARS"&&cents%100===0?0:2,maximumFractionDigits:2}).format(cents/100);
    }
    function price() {
        if(!config || method==="pix_br") return null;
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
        if(m==="pix_br")return true;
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
                    <button class="pri-step" type="button" id="pri-pix-qr" hidden>1. Solicitar QR Code PIX</button>
                    <form id="pri-form" hidden>
                        <label class="pri-field" id="pri-pix-ref-box" hidden><span>Número do pedido (se solicitou o QR pelo formulário)</span><input id="pri-pix-reference" type="text" maxlength="44" placeholder="PRI-MAN-..." autocomplete="off"></label>
                        <label class="pri-field"><span id="pri-email-label"></span><input id="pri-email" type="email" maxlength="254" autocomplete="email" required placeholder="correo@ejemplo.com"></label>
                        <label class="pri-field"><span id="pri-confirm-label"></span><input id="pri-confirm" type="email" maxlength="254" autocomplete="off" required placeholder="correo@ejemplo.com"></label>
                        <p class="pri-note" id="pri-email-note"></p>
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
        dialog.addEventListener("close",()=>{closeTerms(false);resetCaptcha(true);previousFocus?.focus();});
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
        $("terms-back").addEventListener("click",()=>closeTerms());
        $("terms-accept").addEventListener("change",updateTerms);
        $("terms-continue").addEventListener("click",confirmTerms);
        $("captcha-retry").addEventListener("click",()=>{if(!busy){resetCaptcha(true);ensureCaptcha();}});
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
        setText("method-note",br?(proof?"Depois de pagar o QR recebido, informe novamente seu e-mail, o número da operação e anexe o comprovante. Se recebeu o QR pelo Discord, o número do pedido é opcional.":"Solicite seu QR pelo formulário ou pelo Discord. O QR dura 5 minutos após a emissão. Quando o pagamento for concluído, use a opção abaixo para enviar o comprovante."):region==="intl"?l.ppNote:region==="latam"?l.latNote:ar?"Compra única de 30 días. Transferí el importe al alias y enviá el comprobante.": "Cobro cada 30 días hasta que canceles. Si cancelás, conservás el tiempo ya pagado.");
        $("hours").hidden=!manual;setText("hours",l.hours);
        $("bank").hidden=!ar||!available(method);setText("transfer-note",l.transferHelp);setText("alias",config?.bank_alias||"");setText("copy",l.copy);
        $("discord").hidden=!(manual||region==="latam"||!available(method));setText("discord",l.discord);
        $("go-intl").hidden=region!=="latam";setText("go-intl",l.goIntl);
        $("form").hidden=!available(method)||region==="latam"||done;
        $("pix-qr").hidden=!br;$("pix-proof").hidden=!br;
        $("pix-qr").setAttribute("aria-pressed",String(br&&brStep==="qr"));$("pix-proof").setAttribute("aria-pressed",String(proof));
        $("pix-ref-box").hidden=!proof;$("pix-reference").disabled=!proof;
        if(proof&&brReference&&!$("pix-reference").value)$("pix-reference").value=brReference;
        setText("email-label",l.email);setText("confirm-label",l.confirm);setText("email-note",l.emailNote);
        $("email").placeholder=br?"seu@email.com":"correo@ejemplo.com";$("confirm").placeholder=$("email").placeholder;
        $("extra-box").hidden=!price()?.allow_extra;
        setText("extra-label",l.extra+(price()?" ("+price().currency+")":""));
        $("extra").disabled=$("extra-box").hidden;
        $("receipt-box").hidden=!needsReceipt;$("receipt").required=needsReceipt;$("op").required=needsReceipt;
        $("receipt").disabled=!needsReceipt;$("op").disabled=!needsReceipt;setText("receipt-label",l.receipt);setText("op-label",l.operation);
        $("total-box").hidden=!price();setText("total-label",l.total);
        setText("privacy",l.privacy);setText("consent",manual?l.acceptManual:recurring?l.acceptRecurring:l.acceptOnce);
        $("accept").checked=false;setText("submit",proof?"Enviar comprovante":ar?"Enviar comprobante":manual?l.request:l.submit);updateTotal();clearMessage();
        setText("captcha-retry",region==="br"?"Tentar novamente":"Reintentar verificación");
        if(!$("form").hidden)ensureCaptcha();
        if(config&&!available(method)&&region!=="latam")showMessage(l.unavailable);
        if(!config)showMessage(l.missing);
    }
    function updateTotal() {
        const p=price(),extra=extraAmount();setText("total",p&&Number.isSafeInteger(extra)?money(p.amount_minor+extra,p.currency):"—");
        $("submit").disabled=busy||!captchaToken||!available(method)||!Number.isSafeInteger(extra);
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
        previousFocus=document.activeElement;product=initial;region="ar";method="mp";brStep="qr";brReference="";busy=false;done=false;requestId=crypto.randomUUID();signature="";
        $("form").reset();$("result").hidden=true;$("result").replaceChildren();config=null;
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
        if(termsConfirmed&&!$("form").reportValidity())return;const l=tr(),email=$("email").value.trim(),confirm=$("confirm").value.trim(),p=price(),extra=extraAmount();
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
            if(method==="pix_br"){body.pix_stage=brStep;body.pix_reference=pixProof?$("pix-reference").value.trim():"";}
            let d;
            if(preview){
                if(!manual){showMessage(region==="br"?"Simulação concluída. Nenhum pagamento foi iniciado.":"Simulación completada. No se inició ningún cobro.");return;}
                d={ok:true,manual:true,reference:body.pix_reference||"PRI-MAN-"+requestId,notification_accepted:true};
            }else{
                const r=await fetch(API+"/checkout/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
                d=await r.json();
                if(!r.ok||!d.ok)throw Error(region==="br"?"Não foi possível enviar a solicitação. Confira os dados e tente novamente.":(d.error||"No se pudo continuar."));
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
    document.addEventListener("click",function(e){
        const button=e.target.closest("[data-pri-checkout]");
        if(!button)return;
        e.preventDefault();
        const type=button.dataset.priCheckout==="premium"?"premium":"vip";
        open(type);
    });
})();
