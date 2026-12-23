export const modernStyle = String.raw`
.gm-shell{--gm-bg:#261b1d;--gm-rail:#33292b;--gm-card:#33292b;--gm-raised:#44373a;--gm-text:#f5f0f1;--gm-muted:#c6b8bc;--gm-line:#534247;--gm-accent:#ff7597;--gm-strong:#ff0266;--gm-on-accent:#24171b;--gm-interactive:#49353c;--gm-danger:#ff8490;--gm-warning:#e9c366;--gm-success:#82d3a0;--gm-compat:#92bfd4;--gm-shader:#e9c366;--gm-disk-used:#a79a9e;--gm-disk-free:#59494e;--gm-focus:#ff7597;position:fixed;inset:48px 0 0;z-index:8000;display:flex;min-height:0;background:var(--gm-bg);color:var(--gm-text);font-family:Arial,"Liberation Sans",sans-serif;font-size:14px;line-height:1.4;isolation:isolate;font-variant-numeric:lining-nums tabular-nums}
.gm-shell *{box-sizing:border-box}.gm-shell button,.gm-shell input,.gm-shell select{font:inherit}
.gm-shell .DialogButton{background:transparent;border:1px solid transparent;box-shadow:none;color:inherit;min-height:44px;border-radius:5px;text-align:left;padding:9px 12px;font-weight:600;transition:background .1s,border-color .1s}
.gm-shell .DialogButton:hover{background:var(--gm-interactive);color:var(--gm-text)}
.gm-shell .DialogButton:focus,.gm-shell .DialogButton:focus-visible,.gm-shell input:focus-visible,.gm-shell select:focus-visible,.gm-shell summary:focus-visible,.gm-shell button:focus-visible{outline:2px solid var(--gm-focus)!important;outline-offset:2px!important}
.gm-shell .DialogButton:focus{background:var(--gm-interactive)!important}
.gm-shell .DialogButton:disabled{opacity:.45!important}
.gm-rail{width:192px;flex:0 0 192px;background:var(--gm-rail);border-right:1px solid var(--gm-line);display:flex;flex-direction:column;padding:20px 12px 14px;min-height:0;overflow-y:auto}
.gm-brand{display:flex;gap:10px;align-items:center;padding:0 8px 26px}.gm-logo{display:grid;place-items:center;width:28px;flex:0 0 28px;font-size:21px;color:var(--gm-accent)}.gm-brand strong{font-size:20px;font-weight:700;letter-spacing:-.4px}.gm-brand small{display:block;color:var(--gm-muted);font-size:11px}
.gm-nav{display:grid;gap:4px}.gm-nav-item .DialogButton{width:100%;display:flex;align-items:center;gap:10px;color:var(--gm-muted);min-height:46px}.gm-nav-item.active .DialogButton{background:var(--gm-raised)!important;border-color:var(--gm-line)!important;color:var(--gm-text)!important}.gm-nav-item.active svg{color:var(--gm-accent)}.gm-nav-item svg{font-size:17px;flex-shrink:0}.gm-nav-item span{flex:1}.gm-nav-count{font-size:11px;color:var(--gm-muted)}
.gm-rail-footer{margin-top:auto;border-top:1px solid var(--gm-line);padding:12px 7px 0;color:var(--gm-muted);font-size:11px;line-height:1.8}
.gm-main{position:relative;flex:1;overflow-y:auto;min-width:0;scrollbar-width:thin;scrollbar-color:var(--gm-line) transparent}.gm-inner{max-width:1450px;margin:0 auto;padding:24px 28px 52px}
.gm-header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:24px}.gm-header h1{font-size:28px;font-weight:700;letter-spacing:-.5px;line-height:1.15;margin:0}.gm-lede{font-size:13px;color:var(--gm-muted);margin:6px 0 0}.gm-header-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:flex-end;flex-shrink:0}.gm-smallnote,.gm-note{color:var(--gm-muted);font-size:12px}.gm-note{margin-top:4px}
.gm-shell .gm-primary .DialogButton{background:var(--gm-accent)!important;color:var(--gm-on-accent)!important;border-color:var(--gm-accent)!important;min-height:44px;padding:9px 14px}.gm-shell .gm-primary .DialogButton:hover,.gm-shell .gm-primary .DialogButton:focus{background:var(--gm-accent)!important;color:var(--gm-on-accent)!important}
.gm-shell .gm-secondary .DialogButton{background:var(--gm-raised);border-color:var(--gm-line);min-height:44px;font-size:13px}.gm-shell .gm-danger .DialogButton{background:#a1373b!important;color:#fff!important;border-color:#c15b5c!important;text-align:center}.gm-shell .gm-danger .DialogButton:hover,.gm-shell .gm-danger .DialogButton:focus{background:#bd4b4e!important;color:#fff!important}
.gm-card{min-width:0}.gm-card-title{font-weight:700;font-size:16px}.gm-overview-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;border-top:1px solid var(--gm-line);border-bottom:1px solid var(--gm-line);padding:20px 0}
.gm-storage{min-width:0;padding:0 24px 0 0;border-right:1px solid var(--gm-line);display:flex;flex-direction:column;gap:18px}.gm-storage-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.gm-select,.gm-filter-select,.gm-search{background:var(--gm-raised);border:1px solid var(--gm-line);color:var(--gm-text);border-radius:5px;padding:9px 11px;min-height:42px;font-size:13px}.gm-select{max-width:55%;min-width:0}
.gm-donut-line{display:flex;align-items:center;gap:22px;min-width:0}.gm-donut{--fill:0%;position:relative;border-radius:50%;height:148px;width:148px;flex:0 0 148px;background:conic-gradient(from 0deg,var(--gm-accent) 0 var(--fill),var(--gm-line) var(--fill) 100%);display:grid;place-items:center}.gm-donut:before{content:"";position:absolute;inset:12px;background:var(--gm-bg);border-radius:50%}.gm-donut-label{position:relative;text-align:center}.gm-donut-label strong{display:block;font-size:30px;font-weight:700;line-height:1.1}.gm-donut-label small,.gm-storage-values small{color:var(--gm-muted);font-size:12px}.gm-storage-values{display:grid;gap:15px;min-width:0}.gm-storage-values strong{font-size:25px;font-weight:700;white-space:nowrap}.gm-storage-values small{display:block}
.gm-legend{display:flex;justify-content:space-between;gap:8px;color:var(--gm-muted);font-size:12px;border-top:1px solid var(--gm-line);padding-top:10px}.gm-legend strong{color:var(--gm-text);font-weight:600}
.gm-metrics{display:flex;flex-direction:column;min-width:0}.gm-metrics h2{font-size:16px;margin:0 0 7px;font-weight:700}.gm-metric{padding:10px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--gm-line);min-height:48px}.gm-metric:last-child{border-bottom:0}.gm-metric-head{font-weight:600;font-size:13px}.gm-metric strong{font-size:20px;font-weight:700;white-space:nowrap}.gm-metric small{font-size:11px;color:var(--gm-muted);display:block;margin-top:2px}.gm-metric-highlight strong{color:var(--gm-accent)}
.gm-review-banner{margin:16px 0 0;display:flex;align-items:center;gap:16px;padding:10px 0;border-bottom:1px solid var(--gm-line)}.gm-review-banner strong{font-size:13px}.gm-review-banner small{display:block;color:var(--gm-muted);font-size:12px;margin-top:3px}.gm-review-banner .gm-secondary{margin-left:auto;flex-shrink:0}
.gm-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 12px}.gm-section-head h2{font-size:18px;font-weight:700;margin:0}.gm-section-head small{font-size:12px;color:var(--gm-muted)}
.gm-game-table{border-top:1px solid var(--gm-line)}.gm-table-head,.gm-game-row-content{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(65px,.55fr) minmax(110px,.9fr) minmax(70px,.55fr) 16px;align-items:center;gap:12px;padding:0 10px}.gm-table-head{height:34px;color:var(--gm-muted);font-size:12px;font-weight:600;border-bottom:1px solid var(--gm-line)}.gm-game-row-wrap{border-bottom:1px solid var(--gm-line)}.gm-game-row-wrap>.DialogButton{padding:0!important;display:block!important;width:100%!important;height:auto!important;background:transparent!important;border:0!important;border-radius:0!important;min-height:58px!important;text-align:left!important;color:var(--gm-text)!important}.gm-game-row-wrap>.DialogButton>div{width:100%;min-width:0}.gm-game-row-wrap>.DialogButton:hover{background:var(--gm-interactive)!important}.gm-game-row-wrap>.DialogButton:focus{background:var(--gm-interactive)!important;outline-offset:-2px!important}.gm-game-row-content{padding:9px 10px}.gm-game-cell{display:flex;align-items:center;min-width:0}.gm-game-cell>div{width:100%}.gm-game-name{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gm-game-sub{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--gm-muted);margin-top:3px;min-width:0}.gm-game-sub>span+span{border-left:1px solid var(--gm-line);padding-left:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-source,.gm-status{font-size:12px;color:var(--gm-muted);font-weight:400;white-space:normal}.gm-status.review{color:var(--gm-warning)}.gm-status.candidate{color:var(--gm-text)}.gm-table-id{font-size:12px;color:var(--gm-muted)}.gm-table-size{text-align:right;font-size:13px;font-weight:600;white-space:nowrap}.gm-game-chevron{color:var(--gm-muted);justify-self:end}
.gm-filters{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 20px}.gm-search{min-width:160px;flex:1}.gm-filter-select{max-width:100%}
.gm-empty{border-top:1px solid var(--gm-line);color:var(--gm-muted);font-size:14px;padding:24px 0}.gm-banner{padding:12px 0;margin-bottom:16px;border-bottom:1px solid var(--gm-line);color:var(--gm-text);font-size:13px;overflow-wrap:anywhere}.gm-banner.error{color:var(--gm-danger);border-color:var(--gm-line)}.gm-banner button{min-width:32px;min-height:32px;cursor:pointer}
.gm-backup-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--gm-line)}.gm-backup-row strong{font-size:14px}.gm-backup-row small{display:block;color:var(--gm-muted);font-size:12px;margin-top:4px;overflow-wrap:anywhere}.gm-backup-row .gm-secondary{flex-shrink:0}
.gm-settings-card{padding:18px 0;display:grid;gap:10px;border-top:1px solid var(--gm-line)}.gm-setting-line{display:flex;justify-content:space-between;align-items:center;gap:16px}.gm-setting-path{font-size:12px;color:var(--gm-muted);overflow-wrap:anywhere;min-width:0}.gm-setting-line .gm-secondary{flex-shrink:0}
.gm-scrim{position:fixed;inset:48px 0 0;z-index:30;background:#0009}.gm-drawer{position:fixed;inset:48px 0 0 auto;width:min(438px,100%);z-index:31;overflow-y:auto;background:var(--gm-rail);border-left:1px solid var(--gm-line)}.gm-drawer-body{padding:20px 24px}.gm-drawer-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:20px;color:var(--gm-muted);font-size:13px}.gm-drawer h2{font-size:24px;font-weight:700;margin:0 0 6px;line-height:1.2;overflow-wrap:anywhere}.gm-drawer-meta{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;color:var(--gm-muted)}.gm-drawer-section{border-top:1px solid var(--gm-line);padding:18px 0}.gm-drawer-section h3{font-size:15px;font-weight:700;margin:0 0 12px}.gm-breakdown{display:grid;grid-template-columns:1fr 1fr;gap:16px}.gm-breakdown>div+div{border-left:1px solid var(--gm-line);padding-left:16px}.gm-breakdown strong{display:block;font-size:23px}.gm-breakdown small{color:var(--gm-muted);font-size:12px}.gm-drawer-buttons{display:flex;flex-direction:column;gap:8px;margin:12px 0}.gm-drawer-action-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.gm-drawer-action-row>div{min-width:0}.gm-storage-paths{margin-top:10px}.gm-storage-paths .DialogButton{width:100%;display:flex;justify-content:space-between;align-items:center}.gm-storage-path-values{padding:8px 0}.gm-storage-path-values code+code{margin-top:6px}.gm-drawer-buttons .DialogButton{width:100%;text-align:center!important;height:100%}.gm-details{font-size:12px;color:var(--gm-muted);line-height:1.7;overflow-wrap:anywhere}.gm-details summary{padding:8px 0;cursor:pointer}.gm-details code{display:block;white-space:pre-wrap;font-size:11px}
.gm-modal-backdrop{position:fixed;inset:48px 0 0;z-index:60;display:flex;align-items:center;justify-content:center;background:#000b;padding:16px}.gm-modal{width:min(555px,96vw);max-height:calc(100% - 8px);overflow-y:auto;padding:22px;border:1px solid var(--gm-line);border-radius:9px;background:var(--gm-card);box-shadow:0 8px 24px #0005}.gm-modal h2{font-size:22px;margin:0 0 8px;font-weight:700;line-height:1.2}.gm-modal p{font-size:13px;line-height:1.5;color:var(--gm-muted);margin:8px 0 14px}
.gm-modal-option{border-bottom:1px solid var(--gm-line);padding:11px 0;display:flex;align-items:center;gap:10px;min-height:44px}.gm-modal-option input,.gm-check input{accent-color:var(--gm-accent);width:19px;height:19px;flex-shrink:0}.gm-modal-option label{flex:1;font-size:13px}.gm-modal-warning,.gm-modal-info{padding:11px 0;border-top:1px solid var(--gm-line);border-bottom:1px solid var(--gm-line);font-size:13px;line-height:1.5;margin:14px 0}.gm-modal-warning{color:var(--gm-warning)}.gm-modal-info{color:var(--gm-muted)}.gm-modal-rows{display:grid;gap:5px;padding:12px 0;border-top:1px solid var(--gm-line);border-bottom:1px solid var(--gm-line);margin:12px 0;color:var(--gm-text);font-size:13px;overflow-wrap:anywhere}.gm-modal-rows small{color:var(--gm-muted);font-size:12px}.gm-modal-actions{display:flex;flex-direction:column;gap:8px;margin-top:14px}.gm-modal-actions>div>.DialogButton{width:100%;text-align:center}.gm-folder-list{max-height:31vh;overflow-y:auto;display:grid;gap:4px;padding:6px 0;margin:12px 0;border-block:1px solid var(--gm-line)}.gm-folder-list .DialogButton{width:100%;text-align:left}.gm-check{display:flex;align-items:center;gap:10px;font-size:13px;margin:12px 0;min-height:36px}
@media(max-width:1120px){.gm-rail{width:172px;flex-basis:172px}.gm-inner{padding:20px 22px 44px}.gm-overview-top{gap:18px}.gm-storage{padding-right:18px}.gm-donut{height:120px;width:120px;flex-basis:120px}.gm-donut:before{inset:10px}.gm-donut-line{gap:14px}.gm-storage-values strong{font-size:21px}.gm-header-actions{gap:8px}.gm-header-actions>.gm-smallnote{display:none}}
@media(max-width:875px){.gm-rail{width:64px;flex-basis:64px;padding:16px 8px}.gm-brand strong,.gm-brand small,.gm-nav-count,.gm-rail-footer{display:none}.gm-brand{justify-content:center;padding:0 0 20px}.gm-nav-item span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.gm-nav-item .DialogButton{justify-content:center;padding:8px}.gm-inner{padding:18px 20px 40px}.gm-table-head,.gm-game-row-content{grid-template-columns:minmax(0,1fr) minmax(100px,.55fr) 78px 14px;gap:8px}.gm-table-head>span:nth-child(2),.gm-game-row-content>.gm-table-id{display:none}.gm-header h1{font-size:24px}.gm-header{gap:12px}}
@media(max-width:700px){.gm-overview-top{grid-template-columns:1fr;gap:16px}.gm-storage{border-right:0;padding-right:0}.gm-metrics{border-top:1px solid var(--gm-line);padding-top:14px}.gm-header{align-items:flex-start;flex-wrap:wrap}.gm-header-actions{justify-content:flex-start}.gm-table-head,.gm-game-row-content{grid-template-columns:minmax(0,1fr) 84px 70px 12px;gap:5px;padding-inline:4px}.gm-game-sub{font-size:11px}.gm-game-sub>span+span{display:none}.gm-status{font-size:11px}.gm-table-size{font-size:12px}.gm-inner{padding:15px 14px 36px}.gm-storage-values strong{font-size:24px}}
.gm-native-control{padding:0;border:0;background:transparent;min-height:44px}.gm-native-control:focus-within{outline:2px solid var(--gm-focus);outline-offset:2px;border-radius:5px}.gm-native-control.gm-search{min-width:160px}.gm-native-control.gm-filter-select{flex:0 1 auto;min-width:120px}.gm-native-control.gm-select{min-width:115px}.gm-native-control input{min-width:0;width:100%}.gm-choice{padding:0;display:block}.gm-choice .DialogButton{display:flex;align-items:center;gap:10px;width:100%;white-space:normal;min-height:44px;text-align:left;justify-content:flex-start}.gm-choice-mark{color:var(--gm-accent);font-size:20px;flex-shrink:0}.gm-sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.gm-shell .DialogButton.gpfocus,.gm-shell .gm-native-control .gpfocus{outline:2px solid var(--gm-focus)!important;outline-offset:2px!important}
.gm-game-cell{gap:10px}.gm-game-cell>div{width:auto;flex:1;min-width:0}.gm-artwork{display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border-radius:4px;background:var(--gm-raised);color:var(--gm-muted);pointer-events:none;flex-shrink:0}.gm-artwork-header{width:88px;height:42px}.gm-artwork img{width:100%;height:100%;object-fit:cover;display:block}.gm-artwork svg{font-size:19px}.gm-artwork-hero{display:flex;width:100%;height:128px;margin:0 0 14px;border-radius:5px}.gm-artwork-hero svg{font-size:32px}.gm-backup-row .gm-backup-info{flex:1;min-width:0;overflow-wrap:anywhere}.gm-backup-row>.gm-artwork{align-self:center}.gm-art-key{max-width:440px}.gm-art-key input{width:100%}
@media(max-width:875px){.gm-artwork-header{width:66px;height:34px}.gm-game-cell{gap:7px}}@media(max-width:700px){.gm-artwork-header{width:48px;height:28px}.gm-artwork svg{font-size:14px}.gm-artwork-hero svg{font-size:30px}}
.gm-selection-bar{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:3;padding:7px 10px;margin:0 0 8px;background:var(--gm-card);border:1px solid var(--gm-line);border-radius:5px}.gm-selection-count{flex:1;min-width:0}.gm-selection-count strong,.gm-selection-count small{display:block}.gm-selection-count strong{font-size:15px;color:var(--gm-accent)}.gm-selection-count small{font-size:11px;color:var(--gm-muted)}.gm-selection-bar .DialogButton{white-space:nowrap}.gm-games-heading{margin-bottom:8px}.gm-game-row-wrap{touch-action:pan-y;-webkit-touch-callout:none;user-select:none}.gm-game-row-wrap.gm-batch-selected>.DialogButton{background:var(--gm-interactive)!important}.gm-batch-selected>.DialogButton:focus{background:var(--gm-interactive)!important}
.gm-batch-mark{flex-shrink:0;color:var(--gm-accent);font-size:18px}.gm-batch-selected{background:var(--gm-interactive)}.gm-batch-results{max-height:25vh;overflow:auto;border-block:1px solid var(--gm-line);margin:10px 0}.gm-batch-results>div{padding:8px 0;border-bottom:1px solid var(--gm-line);overflow-wrap:anywhere}.gm-batch-results small{display:block;color:var(--gm-muted);font-size:12px}.gm-batch-progress{width:100%;height:10px;accent-color:var(--gm-accent)}
@media(prefers-reduced-motion:reduce){.gm-shell *{transition:none!important;animation:none!important}}


/* UninstallKit: fixed chrome and independently scrolling content. */
.gm-shell{display:grid;grid-template-columns:172px minmax(0,1fr);grid-template-rows:minmax(0,1fr) 48px;inset:48px 0 0;font-size:15px;line-height:1.35;overflow:hidden}
.gm-shell .DialogButton{background-image:none!important;min-width:0!important;max-width:100%;margin:0!important;min-height:44px;border-radius:12px;text-align:left;box-shadow:none;padding:8px 12px}
.gm-shell .DialogButton.gpfocus,.gm-shell .DialogButton:focus,.gm-shell .DialogButton:focus-visible,.gm-shell .gm-native-control .gpfocus,.gm-shell .gm-native-control:focus-within{outline:2px solid var(--gm-focus)!important;outline-offset:-2px!important}
.gm-shell .gm-primary .DialogButton{background:var(--gm-accent)!important;color:var(--gm-on-accent)!important;border-color:var(--gm-accent)!important;border-radius:12px;min-height:44px}
.gm-shell .gm-primary .DialogButton:focus,.gm-shell .gm-primary .DialogButton:hover{background:var(--gm-accent)!important;color:var(--gm-on-accent)!important;outline-color:var(--gm-text)!important}
.gm-shell .gm-secondary .DialogButton{background:var(--gm-raised)!important;border-color:var(--gm-line);border-radius:12px}
.gm-shell .gm-secondary .DialogButton:focus,.gm-shell .gm-secondary .DialogButton:hover{background:var(--gm-interactive)!important}
.gm-shell .gm-danger .DialogButton{border-radius:12px}
.gm-rail{width:auto;flex-basis:auto;grid-column:1;grid-row:1;padding:16px 12px 12px;background:var(--gm-rail);overflow:hidden;min-width:0}
.gm-brand{justify-content:flex-start;padding:0 0 16px;gap:8px;height:60px;flex:none;border-bottom:1px solid var(--gm-line);margin-bottom:14px;min-width:0}
.gm-logo{display:flex;align-items:center;justify-content:center;flex:0 0 32px;width:32px;font-size:32px;color:var(--gm-strong)}
.gm-brand strong{display:block;font-size:15px;letter-spacing:-.4px;white-space:nowrap;min-width:0}
.gm-nav{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;min-width:0;overflow:hidden}
.gm-nav-item{min-width:0;flex:none;width:100%}
.gm-nav-item>.DialogButton{width:100%!important;display:flex!important;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;padding:8px 10px!important;min-height:48px;border-radius:12px;color:var(--gm-text);text-align:left!important}
.gm-nav-item span{flex:1!important;position:static!important;width:auto!important;height:auto!important;clip-path:none!important;overflow-wrap:normal;overflow:visible!important;font-size:14px;line-height:1.2;white-space:nowrap}
.gm-nav-item svg{width:18px;height:18px;font-size:18px;flex:none}
.gm-nav-item.active>.DialogButton{background:var(--gm-interactive)!important;border-color:var(--gm-strong)!important;color:var(--gm-text)!important}
.gm-nav-item.active svg{color:var(--gm-accent)}
.gm-exit{margin-top:auto;padding-top:8px;border-top:0}
.gm-exit>.DialogButton{min-height:48px;background:var(--gm-raised)!important;border-color:var(--gm-line)!important}

.gm-main{grid-column:2;grid-row:1;min-height:0;min-width:0;overflow:hidden;position:relative}
.gm-page{height:100%;min-height:0;overflow:hidden}
.gm-inner{display:flex!important;flex-direction:column!important;width:100%;height:100%;max-width:2000px;min-height:0;min-width:0;padding:16px 24px 8px;margin:0 auto;overflow:hidden}
.gm-inner>.gm-header,.gm-inner>.gm-storage-strip,.gm-inner>.gm-fixed-filters,.gm-inner>.gm-banner{flex:none}
.gm-header{margin-bottom:12px;gap:12px;align-items:center;flex-wrap:nowrap}
.gm-header h1{font-size:30px;letter-spacing:-.8px;line-height:1.1;white-space:nowrap}
.gm-header-actions{gap:8px;flex-wrap:nowrap;min-width:0}
.gm-header-actions>.gm-primary .DialogButton{display:flex;align-items:center;justify-content:center;gap:8px;min-width:100px!important}
.gm-header-select{min-width:118px;max-width:192px;flex:0 1 auto}
.gm-native-control{border-radius:12px;min-width:0;max-width:100%}
.gm-native-control input,.gm-native-control select,.gm-native-control .DialogInput,.gm-native-control .DialogDropDown{min-height:44px;border-radius:12px;background:var(--gm-raised);color:var(--gm-text);border:1px solid var(--gm-line);box-shadow:none;margin:0;max-width:100%;width:100%;padding:8px 10px;font-size:13px}
.gm-native-control input::placeholder{color:var(--gm-muted);opacity:1}
.gm-native-control.gm-header-select{min-width:118px}
.gm-page-content{flex:1;min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--gm-line) transparent;padding-right:2px}
.gm-banner{margin:0 0 8px;padding:6px 0;max-height:68px;overflow:auto}
.gm-storage-strip{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch;border:0;padding:0;margin:0 0 12px;min-width:0}
.gm-drive-group{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;min-width:0;align-items:stretch}
.gm-drive-group.single{grid-template-columns:1fr}
.gm-drive-meter,.gm-strip-metric{display:flex;flex-direction:column;justify-content:flex-start;min-width:0;padding:10px 12px;background:var(--gm-card);border:1px solid var(--gm-line);border-radius:12px;gap:4px;overflow:hidden}
.gm-drive-meter{flex:initial}
.gm-drive-head{display:flex;align-items:center;gap:8px;min-width:0}
.gm-drive-meter svg{width:60px;height:60px;flex:0 0 60px;display:block}
.gm-drive-copy{min-width:0;line-height:1.2}.gm-drive-copy span{display:block;font-size:13px;color:var(--gm-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gm-drive-copy strong{display:block;margin:3px 0;font-size:19px;font-weight:700;letter-spacing:-.4px;white-space:nowrap}
.gm-drive-copy small{color:var(--gm-muted);font-size:12px}
.gm-data-legend{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;border-top:1px solid var(--gm-line);margin-top:auto;padding-top:6px;min-width:0;line-height:1.2}
.gm-data-legend span,.gm-disk-legend span{display:flex;align-items:center;gap:4px;color:var(--gm-muted);font-size:12px;white-space:nowrap}
.gm-data-legend strong{font-size:12px!important;font-weight:700;white-space:nowrap;letter-spacing:0!important;text-align:right}
.gm-data-swatch{display:inline-block;width:8px;height:8px;flex:none;border-radius:2px;background:var(--gm-disk-used)}
.gm-data-swatch.compat{background:var(--gm-compat)}.gm-data-swatch.shader{background:var(--gm-shader)}.gm-data-swatch.disk{background:var(--gm-disk-used)}
.gm-strip-metric small{display:block;font-size:13px;color:var(--gm-muted);margin:0;line-height:1.25}
.gm-strip-metric>strong{display:block;font-size:27px;font-weight:700;letter-spacing:-.5px;line-height:1.15;white-space:nowrap}
.gm-potential>strong{color:var(--gm-success)}
.gm-disk-legend{display:grid;gap:4px;margin-top:auto;border-top:1px solid var(--gm-line);padding-top:6px}
.gm-disk-legend span{font-size:11px}
.gm-drive-pages{grid-column:1/-1;display:flex;align-items:center;gap:8px;justify-content:center;color:var(--gm-muted);font-size:12px;min-height:28px}
.gm-drive-pages>.DialogButton{min-height:28px!important;padding:3px 10px!important;text-align:center!important}
.gm-overview-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;border-bottom:1px solid var(--gm-line);padding:4px 8px 12px}
.gm-overview-metrics .gm-metric{border:0;min-height:48px;display:flex;flex-direction:column;align-items:flex-start;gap:5px;border-right:1px solid var(--gm-line);padding:0 10px 0 0}
.gm-overview-metrics .gm-metric:last-child{border-right:0}
.gm-fixed-filters{display:flex;flex-wrap:nowrap;gap:8px;align-items:center;margin:0 0 12px;min-width:0}
.gm-fixed-filters .gm-search{flex:1 1 270px;max-width:330px;min-width:125px}
.gm-fixed-filters .gm-filter-select{min-width:100px;max-width:180px;flex:0 1 auto}

.gm-focus-layout{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(0,1fr);gap:16px;align-items:stretch;min-width:0;min-height:0;flex:1;overflow:hidden}
.gm-focus-layout.selection-mode{grid-template-columns:1fr}
.gm-focus-list{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden}
.gm-focus-list-label{display:flex;align-items:center;justify-content:space-between;font-size:13px;color:var(--gm-muted);padding:4px 4px 8px;flex:none}
.gm-list-scroll{flex:1;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--gm-line) transparent;padding:2px 3px 3px 2px}
.gm-list-scroll .gm-section-head{padding-bottom:8px}
.gm-focus-list .gm-selection-bar{position:static;flex:none}
.gm-focus-table{border:0}
.gm-focus-table .gm-table-head{display:none}
.gm-focus-table .gm-game-row-wrap{border:0;margin:0 0 4px;min-width:0}
.gm-focus-table .gm-game-row-wrap>.DialogButton{display:block!important;background:var(--gm-card)!important;border:1px solid transparent!important;border-radius:8px!important;margin:0!important;width:100%!important;min-width:0!important;max-width:100%!important}
.gm-focus-table .gm-game-row-wrap>.DialogButton:hover{background:var(--gm-interactive)!important}
.gm-focus-table .gm-game-row-content{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:8px 10px;min-height:60px}
.gm-focus-table .gm-table-id,.gm-focus-table .gm-col-status,.gm-focus-table .gm-game-chevron{display:none}
.gm-focus-table .gm-game-cell{gap:10px}.gm-focus-table .gm-artwork-header{width:94px;height:44px;border-radius:7px}
.gm-focus-table .gm-game-name{font-size:15px;font-weight:700;overflow:hidden;text-overflow:ellipsis}
.gm-focus-table .gm-game-sub{margin-top:4px;flex-wrap:wrap;gap:4px;font-size:12px;line-height:1.2}
.gm-focus-table .gm-game-sub>span+span{border:0;padding:0;white-space:nowrap}
.gm-focus-table .gm-game-sub>span+span:before{content:"·";padding-right:4px;color:var(--gm-muted)}
.gm-focus-table .gm-status.candidate{color:var(--gm-success)}.gm-focus-table .gm-status.review{color:var(--gm-warning)}
.gm-focus-table .gm-table-size{font-size:15px;font-weight:700}
.gm-focus-table .gm-preview-selected>.DialogButton{background:var(--gm-interactive)!important;border-color:var(--gm-focus)!important;outline:1px solid var(--gm-focus);outline-offset:-1px}
.gm-focus-table .DialogButton.gpfocus,.gm-focus-table .DialogButton:focus{outline-offset:-2px!important}
.gm-focus-detail{position:relative;top:auto;align-self:stretch;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--gm-line) transparent;border:1px solid var(--gm-line);background:var(--gm-card);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;gap:0}
.gm-focus-detail>*{flex-shrink:0}
.gm-focus-detail .gm-artwork-hero{height:clamp(72px,12vh,115px);margin-bottom:10px;background:var(--gm-bg);border-radius:8px}
.gm-focus-detail h2{font-size:24px;line-height:1.15;margin:0 0 6px;letter-spacing:-.5px;overflow-wrap:anywhere}
.gm-focus-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;color:var(--gm-muted);font-size:13px}
.gm-focus-meta .gm-status{margin-left:auto;font-size:13px}
.gm-focus-meta .gm-status:not(.review):not(.candidate){color:var(--gm-success)}
.gm-focus-total{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0 6px;color:var(--gm-muted);font-size:13px}
.gm-focus-total strong{font-size:23px;color:var(--gm-text);white-space:nowrap;letter-spacing:-.5px}
.gm-focus-breakdown-bar{display:flex;flex-shrink:0;height:7px;border-radius:4px;overflow:hidden;background:var(--gm-disk-free);margin:0 0 4px}
.gm-focus-breakdown-bar span:first-child,.gm-focus-breakdown-row i{background:var(--gm-compat)}
.gm-focus-breakdown-bar span:last-child,.gm-focus-breakdown-row.shader i{background:var(--gm-shader)}
.gm-focus-breakdown-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--gm-line);gap:8px;font-size:13px}
.gm-focus-breakdown-row span{color:var(--gm-muted)}.gm-focus-breakdown-row i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px}
.gm-focus-actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:10px 0 8px;min-width:0}
.gm-focus-actions>div{min-width:0}
.gm-shell .gm-focus-actions .DialogButton,.gm-shell .gm-focus-detail>.gm-secondary .DialogButton{display:flex;justify-content:center;align-items:center;gap:6px;min-height:44px;font-size:13px;padding:8px 7px!important;white-space:normal;text-align:center!important;width:100%}
.gm-focus-detail .gm-note{margin-top:6px;font-size:11px;line-height:1.35}
.gm-footer{grid-column:1/-1;grid-row:2;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 20px;border-top:1px solid var(--gm-line);background:var(--gm-rail);color:var(--gm-muted);font-size:13px;overflow:hidden}
.gm-footer>div:first-child{display:flex;align-items:center;gap:5px;white-space:nowrap}
.gm-footer>div:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gm-key{display:inline-flex;align-items:center;justify-content:center;height:22px;width:22px;border:1px solid var(--gm-line);border-radius:50%;font-weight:700;font-size:11px;color:var(--gm-text);margin-right:3px}
.gm-key:not(:first-child){margin-left:12px}.gm-start{width:auto;padding:0 5px;border-radius:5px}.gm-footer-sep{margin:0 7px}
@media(max-width:1120px){
 .gm-shell{grid-template-columns:148px minmax(0,1fr)}
 .gm-inner{padding:14px 14px 8px}
 .gm-rail{padding:12px 8px 8px}
 .gm-brand strong{font-size:13px}.gm-logo{width:26px;flex-basis:26px;font-size:26px}
 .gm-nav-item span{font-size:12px}
 .gm-nav-item>.DialogButton{padding-inline:7px!important;gap:6px}
 .gm-storage-strip{gap:6px}.gm-drive-group{gap:6px}
 .gm-drive-meter,.gm-strip-metric{padding:8px;gap:3px}
 .gm-drive-meter svg{width:48px;height:48px;flex-basis:48px}
 .gm-drive-copy strong{font-size:15px}.gm-drive-copy span,.gm-strip-metric small{font-size:12px}.gm-drive-copy small{font-size:11px}
 .gm-strip-metric>strong{font-size:22px}.gm-data-legend span,.gm-data-legend strong{font-size:11px!important}.gm-disk-legend span{font-size:10px}
 .gm-focus-layout{gap:10px}.gm-focus-detail{padding:10px}
 .gm-focus-table .gm-artwork-header{width:74px;height:36px}.gm-focus-table .gm-game-name{font-size:14px}
 .gm-shell .gm-focus-actions .DialogButton{font-size:12px}
 .gm-header h1{font-size:26px}.gm-header-select,.gm-native-control.gm-header-select{min-width:105px;max-width:140px}
}
@media(max-width:875px){
 .gm-shell{grid-template-columns:104px minmax(0,1fr);grid-template-rows:minmax(0,1fr) 40px}
 .gm-rail{padding:8px 6px}
 .gm-brand{height:42px;padding:0 0 6px;justify-content:center;margin-bottom:8px}
 .gm-brand strong{display:none}.gm-logo{font-size:28px}
 .gm-nav{gap:4px}.gm-nav-item>.DialogButton{flex-direction:column;min-height:48px;gap:3px;justify-content:center;padding:4px!important;text-align:center!important}
 .gm-nav-item span{flex:none!important;white-space:normal;font-size:11px;line-height:1.15}
 .gm-nav-item svg{width:16px;height:16px}
 .gm-exit{padding-top:4px}
 .gm-inner{padding:8px 10px 6px}
 .gm-header{margin-bottom:8px;gap:6px}.gm-header h1{font-size:23px}
 .gm-header-actions{gap:6px}.gm-header-actions>.gm-primary .DialogButton{min-width:65px!important}
 .gm-header-select,.gm-native-control.gm-header-select{min-width:86px;max-width:110px}
 .gm-shell .DialogButton,.gm-shell .gm-primary .DialogButton,.gm-shell .gm-secondary .DialogButton{min-height:36px}
 .gm-native-control input,.gm-native-control select,.gm-native-control .DialogInput,.gm-native-control .DialogDropDown{min-height:36px;padding:5px 6px;font-size:11px}
 .gm-storage-strip{grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);margin-bottom:8px;gap:4px}
 .gm-drive-group{gap:4px}.gm-drive-meter,.gm-strip-metric{padding:6px;gap:3px;border-radius:8px}
 .gm-drive-head{gap:4px}.gm-drive-meter svg{width:39px;height:39px;flex-basis:39px}
 .gm-drive-copy strong{font-size:12px;white-space:normal;overflow-wrap:anywhere}.gm-drive-copy span,.gm-strip-metric small{font-size:10px}.gm-drive-copy small{font-size:9px}
 .gm-strip-metric>strong{font-size:18px}.gm-data-legend{gap:3px 4px;padding-top:4px}.gm-data-legend span,.gm-data-legend strong{font-size:10px!important}
 .gm-disk-legend{gap:3px;padding-top:4px}.gm-disk-legend span{font-size:9px;white-space:normal}
 .gm-data-swatch{height:6px;width:6px}
 .gm-fixed-filters{margin-bottom:8px;gap:4px}.gm-fixed-filters .gm-search{min-width:100px}.gm-fixed-filters .gm-filter-select{min-width:74px}
 .gm-focus-layout{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}
 .gm-focus-list-label{font-size:11px;padding-bottom:4px}
 .gm-focus-table .gm-game-row-content{min-height:49px;gap:5px;padding:5px 6px}.gm-focus-table .gm-artwork-header{width:48px;height:28px}.gm-focus-table .gm-game-cell{gap:6px}.gm-focus-table .gm-game-name{font-size:12px}.gm-focus-table .gm-game-sub,.gm-focus-table .gm-source,.gm-focus-table .gm-status{font-size:10px}.gm-focus-table .gm-table-size{font-size:12px}
 .gm-focus-detail{padding:8px;border-radius:8px}.gm-focus-detail .gm-artwork-hero{height:56px;margin-bottom:6px}
 .gm-focus-detail h2{font-size:18px}.gm-focus-meta,.gm-focus-meta .gm-source,.gm-focus-meta .gm-status{font-size:10px}
 .gm-focus-total{padding:6px 0 4px;font-size:11px}.gm-focus-total strong{font-size:18px}
 .gm-focus-breakdown-row{font-size:11px;padding:5px 0}
 .gm-focus-actions{margin-top:6px;gap:4px}.gm-shell .gm-focus-actions .DialogButton,.gm-shell .gm-focus-detail>.gm-secondary .DialogButton{min-height:36px;font-size:11px;padding:5px!important}
 .gm-footer{padding:0 8px;font-size:11px}.gm-footer>div:last-child{font-size:10px}.gm-key:not(:first-child){margin-left:5px}
}
@media(max-height:740px) and (min-width:876px){
 .gm-inner{padding-top:10px}.gm-header{margin-bottom:8px}
 .gm-storage-strip{margin-bottom:8px}.gm-drive-meter,.gm-strip-metric{padding:8px 10px}.gm-drive-meter svg{width:52px;height:52px;flex-basis:52px}
 .gm-fixed-filters{margin-bottom:8px}.gm-focus-detail .gm-artwork-hero{height:68px;margin-bottom:6px}
 .gm-focus-total{padding:6px 0 4px}.gm-focus-breakdown-row{padding:5px 0}.gm-focus-actions{margin:8px 0 6px}
}
@media(max-width:675px){
 .gm-shell{grid-template-columns:88px minmax(0,1fr)}
 .gm-header{flex-wrap:wrap}
 .gm-storage-strip{grid-template-columns:repeat(4,minmax(128px,1fr));overflow-x:auto;scrollbar-width:thin}
 .gm-drive-group{grid-column:span 2}
 .gm-footer>div:last-child{display:none}
}
@media(min-width:1550px) and (min-height:950px){
 .gm-shell{grid-template-columns:258px minmax(0,1fr);grid-template-rows:minmax(0,1fr) 64px;font-size:19px}
 .gm-inner{padding:24px 36px 12px}
 .gm-rail{padding:24px 18px 18px}
 .gm-brand{height:84px;gap:12px;padding-bottom:24px;margin-bottom:20px}.gm-logo{font-size:48px;width:48px;flex-basis:48px}.gm-brand strong{font-size:22px}
 .gm-nav{gap:12px}.gm-nav-item>.DialogButton{min-height:66px;gap:12px;padding:12px 15px!important;border-radius:18px}.gm-nav-item span{font-size:21px}.gm-nav-item svg{width:27px;height:27px;font-size:27px}
 .gm-exit>.DialogButton{min-height:66px}
 .gm-header{margin-bottom:18px;gap:18px}.gm-header h1{font-size:44px}
 .gm-header-actions{gap:12px}.gm-header-select,.gm-native-control.gm-header-select{min-width:180px;max-width:250px}
 .gm-shell .DialogButton,.gm-shell .gm-primary .DialogButton,.gm-shell .gm-secondary .DialogButton{min-height:60px;font-size:19px;border-radius:18px;padding:12px 18px}
 .gm-native-control input,.gm-native-control select,.gm-native-control .DialogInput,.gm-native-control .DialogDropDown{min-height:60px;font-size:19px;border-radius:18px;padding:12px 15px}
 .gm-storage-strip{gap:12px;margin-bottom:18px}.gm-drive-group{gap:12px}
 .gm-drive-meter,.gm-strip-metric{padding:14px 18px;border-radius:18px;gap:6px}
 .gm-drive-head{gap:12px}.gm-drive-meter svg{width:90px;height:90px;flex-basis:90px}
 .gm-drive-copy strong{font-size:27px}.gm-drive-copy span,.gm-strip-metric small{font-size:18px}.gm-drive-copy small{font-size:17px}
 .gm-strip-metric>strong{font-size:40px}.gm-data-legend{gap:6px 12px;padding-top:9px}.gm-data-legend span,.gm-data-legend strong{font-size:17px!important}.gm-disk-legend span{font-size:16px}.gm-data-swatch{width:12px;height:12px}
 .gm-fixed-filters{gap:12px;margin-bottom:18px}.gm-fixed-filters .gm-search{max-width:495px}.gm-fixed-filters .gm-filter-select{min-width:150px;max-width:260px}
 .gm-focus-layout{gap:24px}.gm-focus-list-label{font-size:19px;padding:6px 6px 10px}
 .gm-focus-table .gm-game-row-wrap{margin-bottom:6px}.gm-focus-table .gm-game-row-wrap>.DialogButton{border-radius:12px!important}
 .gm-focus-table .gm-game-row-content{padding:12px 15px;min-height:86px;gap:15px}.gm-focus-table .gm-artwork-header{width:140px;height:66px;border-radius:10px}
 .gm-focus-table .gm-game-name{font-size:22px}.gm-focus-table .gm-game-sub,.gm-focus-table .gm-source,.gm-focus-table .gm-status{font-size:17px}.gm-focus-table .gm-table-size{font-size:22px}
 .gm-focus-detail{padding:18px 24px;border-radius:18px}.gm-focus-detail .gm-artwork-hero{height:clamp(130px,12vh,172px);margin-bottom:15px}
 .gm-focus-detail h2{font-size:35px}.gm-focus-meta,.gm-focus-meta .gm-source,.gm-focus-meta .gm-status{font-size:18px}
 .gm-focus-total{font-size:19px;padding:14px 0 8px}.gm-focus-total strong{font-size:33px}.gm-focus-breakdown-bar{height:10px}.gm-focus-breakdown-row{font-size:18px;padding:12px 0}.gm-focus-actions{gap:12px;margin:15px 0 12px}
 .gm-shell .gm-focus-actions .DialogButton,.gm-shell .gm-focus-detail>.gm-secondary .DialogButton{min-height:60px;font-size:19px}.gm-focus-detail .gm-note{font-size:16px}
 .gm-footer{padding:0 30px;font-size:18px}.gm-key{height:29px;width:29px;font-size:15px}.gm-modal{width:min(720px,94vw);padding:28px}.gm-modal h2{font-size:28px}.gm-modal p,.gm-modal-rows,.gm-modal-warning,.gm-modal-info,.gm-check{font-size:17px}
}

.gm-fixed-filters .gm-scan-state{margin-left:auto;display:flex;align-items:center;gap:6px;white-space:nowrap;color:var(--gm-muted);font-size:12px}
.gm-scan-state i{width:7px;height:7px;border-radius:50%;background:var(--gm-disk-free)}
.gm-scan-state i.ready{background:var(--gm-success)}.gm-scan-state i.pending{background:var(--gm-warning)}
@media(max-height:900px) and (min-width:876px){
 .gm-focus-detail .gm-artwork-hero{height:80px;margin-bottom:8px}
 .gm-focus-total{padding-top:8px}.gm-focus-breakdown-row{padding:6px 0}
 .gm-focus-detail .gm-note{margin-top:4px}
}
@media(max-height:740px) and (min-width:876px){
 .gm-focus-detail .gm-artwork-hero{height:56px;margin-bottom:6px}
 .gm-focus-total{padding-top:4px}.gm-focus-breakdown-row{padding:4px 0}
}
@media(max-width:875px){
 .gm-fixed-filters .gm-scan-state{font-size:10px;gap:3px}
 .gm-scan-state i{width:5px;height:5px}
}
@media(max-height:580px){
 .gm-focus-detail .gm-artwork-hero{display:none}
 .gm-focus-detail h2{font-size:16px;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .gm-focus-detail .gm-note{display:none}
 .gm-focus-detail .gm-focus-total{padding:4px 0 3px}
 .gm-focus-detail .gm-focus-breakdown-row{padding:3px 0}
 .gm-focus-detail .gm-focus-actions{margin:4px 0;gap:4px}
 .gm-focus-detail .gm-focus-breakdown-bar{height:5px;margin-bottom:2px}
 .gm-shell .gm-focus-actions .DialogButton,.gm-shell .gm-focus-detail>.gm-secondary .DialogButton{min-height:32px}
}
@media(min-width:1550px) and (min-height:950px){.gm-fixed-filters .gm-scan-state{font-size:18px;gap:9px}.gm-scan-state i{width:10px;height:10px}}

.gm-focus-detail .gm-note{margin-bottom:0}
@media(max-height:740px) and (min-width:876px){.gm-focus-detail{padding:8px 12px}}
@media(max-height:580px){
 .gm-focus-detail{padding:5px 8px}
 .gm-focus-detail .gm-focus-total{padding:2px 0}
 .gm-focus-detail .gm-focus-total strong{font-size:15px}
 .gm-focus-detail .gm-focus-breakdown-row{padding:2px 0}
 .gm-focus-detail .gm-focus-actions{margin:2px 0}
}
`;
