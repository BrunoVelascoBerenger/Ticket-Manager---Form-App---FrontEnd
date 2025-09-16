sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Item"
],
function (Controller, MessageToast, JSONModel, CoreItem) {
    "use strict";

    return Controller.extend("tmform.controller.ScreenForm", {
        onInit: function () {
            var jQueryScript = document.createElement('script');
			jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/jszip.js');
			document.head.appendChild(jQueryScript);
		
			var jQueryScript = document.createElement('script');
			jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/xlsx.js');
			document.head.appendChild(jQueryScript);


            // Inicializa o modelo JSON com os dados iniciais
           var oData = {
                "TipoChamado": 1, // 0: Análise, 1: Estimativa, 2: Execução
                "IdChamado": "", // Adicione este se ele for bindado
                "Cliente": "", 
                "Acao": "",
                "DataAbertura" : null, 
                "Tecnologia": "", 
                "Modulo": "",
                "Ambiente": "", // Adicione este se ele for bindado
                "Solicitante": "", // Adicione este se ele for bindado (embora esteja sendo preenchido no init)
                "EmAtendimento": "", // Adicione este se ele for bindado
                "Complexidade": "", // Adicione este se ele for bindado
                "Prioridade": "", // Adicione este se ele for bindado
                "Anexo": "", // Adicione este se ele for bindado
                "CenarioErro": "", // Adicione este se ele for bindado
                "CenarioSucesso": "", // Adicione este se ele for bindado
                "AcessoProdutivo": "", // Adicione este se ele for bindado
                "ConsultorTecnico": "" // Adicione este se ele for bindado
            };

            // Armazena uma cópia profunda dos dados iniciais
            //this._oInitialViewModelData = JSON.parse(JSON.stringify(oData));

            // Inicializa o modelo JSON com os dados
            var oViewModel = new JSONModel(oData); 
            this.getView().setModel(oViewModel, "viewModel");   //Setando o modelo JSON na view

            var oSelectAcao = this.byId("sAcao"); // Obtenha a referência ao seu Select
            var oSelectCliente = this.byId("sCliente"); // Obtenha a referência ao seu Select Cliente
            var oSelectTecnologia = this.byId("sTecnologia"); // Obtenha a referência ao seu Select Tecnologia
            var oSelectModulo = this.byId("sModulo"); // Obtenha a referência ao seu Select Módulo
            var oSelectConsultorTecnico = this.byId("sConsultorTecnico"); // Obtenha a referência ao seu Select Consultor Técnico

            
            var oBlankItem = new CoreItem({
                key: "",
                text: ""
            });

            // Adiciona o item em branco no início do Select Acao
            setTimeout(function() {
                oSelectAcao.insertItem(oBlankItem); // Insere o item em branco no início
                oSelectCliente.insertItem(oBlankItem.clone()); // Insere o item em branco no Select Cliente
                oSelectTecnologia.insertItem(oBlankItem.clone()); // Insere o item em branco no Select Tecnologia
                oSelectModulo.insertItem(oBlankItem.clone()); // Insere o item em branco no Select Módulo
                oSelectConsultorTecnico.insertItem(oBlankItem.clone()); // Insere o item em branco no Select Consultor Técnico

                console.log(oSelectConsultorTecnico);

                // Definir o item em branco como selecionado, caso não esteja
                if (oViewModel.getProperty("/Acao") === "") {
                    oSelectAcao.setSelectedKey("");
                }

                if (oViewModel.getProperty("/Cliente") === "") {
                    oSelectCliente.setSelectedKey("");
                }

                if (oViewModel.getProperty("/Tecnologia") === "") {
                    oSelectTecnologia.setSelectedKey("");
                }

                if (oViewModel.getProperty("/Modulo") === "") {
                    oSelectModulo.setSelectedKey("");
                }

                if (oViewModel.getProperty("/ConsultorTecnico") === "") {
                    oSelectModulo.setSelectedKey("");
                }

            }, 1000); // Pequeno atraso para o binding assíncrono


            //var oInputAnexo = this.byId("iAnexo");
            //oInputAnexo.setEnabled(false); // Desabilita o campo de anexo

            // Verifica se o serviço ushell está disponível (geralmente sim no Launchpad)
            if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getUser()) {
                var oUser = sap.ushell.Container.getUser();
                var sUserId = oUser.getId(); // Ex: C000123
                var sFullName = oUser.getFullName(); // Ex: João da Silva
                var sEmail = oUser.getEmail(); // Ex: joao.silva@example.com

                // Exemplo: Preencher um campo Input com o ID do usuário
                var oInputUserId = this.byId("iSolicitante"); // Supondo que você tenha um <Input id="myUserInput" /> no seu XML
                if (oInputUserId) {
                    oInputUserId.setValue(sFullName);
                    // Opcional: Desabilitar o campo para evitar que o usuário altere
                    oInputUserId.setEnabled(false);
                }

                // Exemplo: Preencher um campo Text ou Label
                /*var oUserLabel = this.byId("myUserLabel"); // Supondo que você tenha um <Text id="myUserLabel" />
                if (oUserLabel) {
                    oUserLabel.setText("Logado como: " + sFullName + " (" + sUserId + ")");
                }*/

                MessageToast.show("Usuário logado: " + sFullName);

            } else {
                MessageToast.show("Não foi possível obter o usuário logado via ushell.");
                console.warn("sap.ushell.Container.getUser() não disponível.");
                // Em ambiente de desenvolvimento local (sem Launchpad), você pode querer simular um usuário
                // this.byId("myUserInput").setValue("DEV_USER");
            }

            this.onEmAtendimentoChange();
            this.onAmbienteChange();

        },

        onEmAtendimentoChange: function (oEvent) {
            var oSelectEmAtendimento = this.byId("sEmAtendimento");
            var sSelectedKey = oSelectEmAtendimento.getSelectedKey();

            var oFormEConsultorTecnico = this.byId("formEConsultorTecnico");

            if (sSelectedKey === "S") {
                oFormEConsultorTecnico.setVisible(true) // Habilita o campo de anexo
            } else {
                oFormEConsultorTecnico.setVisible(false); // Desabilita o campo de anexo
                var sSelectedKeyConsultorTecnico = this.byId("sConsultorTecnico");
                sSelectedKeyConsultorTecnico.setSelectedKey(""); // Limpa o valor do campo de consultor técnico
            }
        },

        onAmbienteChange: function (oEvent) {
            var oSelectAmbiente = this.byId("sAmbiente");
            var sSelectedKey = oSelectAmbiente.getSelectedKey();

            var oFormEAcessoProdutivo = this.byId("formEAcessoProdutivo");

            if (sSelectedKey === "PRD") {
                oFormEAcessoProdutivo.setVisible(true); // Habilita o campo de acesso produtivo
            } else {
                oFormEAcessoProdutivo.setVisible(false); // Desabilita o campo de acesso produtivo
                var sSelectedKeyAcessoProdutivo = this.byId("sAcessoProdutivo");
                sSelectedKeyAcessoProdutivo.setSelectedKey(""); // Limpa o valor do
            }
        },

        onClearPress: function () {
            var oView      = this.getView();
            var oModel     = oView.getModel();
            //var oData      = oModel.getData();

            oView.byId("rbgTipoChamado").setSelectedIndex(0); // Reseta o RadioButtonGroup para Anális
            oView.byId("sAcao").setSelectedKey(""); // Limpa o campo Ação Selecionada
            oView.byId("sCliente").setSelectedKey(""); // Limpa o campo Cliente Selecionado
            oView.byId("iIdChamado").setValue(""); // Limpa o campo Id do Chamado
            oView.byId("sAmbiente").setSelectedKey(""); // Limpa o campo Ambiente
            //oView.byId("iSolicitante").setValue(""); // Limpa o campo Solicitante
            oView.byId("sTecnologia").setSelectedKey(""); // Limpa o campo  Tecnologia Selecionada
            oView.byId("sModulo").setSelectedKey(""); // Limpa o campo Módulo Selecionado
            oView.byId("sEmAtendimento").setSelectedKey(""); // Limpa o campo Em Atendimento
            oView.byId("sComplexidade").setSelectedKey(""); // Limpa o campo Complexidade
            oView.byId("sPrioridade").setSelectedKey(""); // Limpa o campo Prioridade
            oView.byId("fileUploader").setValue(""); // Limpa o campo Anexo
            oView.byId("iCenarioErro").setValue(""); // Limpa o campo Cenário de Erro
            oView.byId("iCenarioSucesso").setValue(""); // Limpa o campo Cenário de Sucesso
            oView.byId("sAcessoProdutivo").setSelectedKey(""); // Limpa o campo Acesso Produtivo
            oView.byId("sConsultorTecnico").setSelectedKey(""); // Limpa o campo Consultor Técnico

            this.onEmAtendimentoChange();
            this.onAmbienteChange();
            
			MessageToast.show("Formulário limpo!");

        },

        getChamadoData: function () {
            var oView = this.getView();
            var oModel = oView.getModel("viewModel"); // Obtém o modelo JSON da view
            var oChamado = oModel.getData();

            // Obtém os valores dos campos do formulário
            oChamado.TipoChamado = this.byId("rbgTipoChamado").getSelectedIndex(); // Obtém o índice do RadioButtonGroup
            oChamado.Acao = this.byId("sAcao").getSelectedKey();
            oChamado.Cliente = this.byId("sCliente").getSelectedKey();
            oChamado.IdChamado = this.byId("iIdChamado").getValue().toUpperCase(); // Obtém o valor do campo Id do Chamado e converte para maiúsculas
            oChamado.Ambiente = this.byId("sAmbiente").getSelectedKey();
            oChamado.Solicitante = this.byId("iSolicitante").getValue();
            oChamado.Tecnologia = this.byId("sTecnologia").getSelectedKey();
            oChamado.Modulo = this.byId("sModulo").getSelectedKey();
            oChamado.EmAtendimento = this.byId("sEmAtendimento").getSelectedKey();
            oChamado.Complexidade = this.byId("sComplexidade").getSelectedKey();
            oChamado.Prioridade = this.byId("sPrioridade").getSelectedKey();
            //oChamado.Anexo = this.byId("iAnexo").getValue();
            oChamado.CenarioErro = this.byId("iCenarioErro").getValue();
            oChamado.CenarioSucesso = this.byId("iCenarioSucesso").getValue();
            oChamado.AcessoProdutivo = this.byId("sAcessoProdutivo").getSelectedKey();
            oChamado.ConsultorTecnico = this.byId("sConsultorTecnico").getSelectedKey();

            if (oChamado.TipoChamado == 0) {
                oChamado.TipoChamado = "Análise"; // Se for Análise, define a tecnologia como "Análise"
            } else if (oChamado.TipoChamado == 1) {
                oChamado.TipoChamado = "Estimativa"; // Se for Estimativa, define a tecnologia como "Estimativa"
            } else if (oChamado.TipoChamado == 2) {
                oChamado.TipoChamado = "Execução"; // Se for Execução, define a tecnologia como "Execução"
            }

            return oChamado;       
        },

        onSave: function () {
            var that = this
            var oView = this.getView();
            var oModel1 = this.getOwnerComponent().getModel();
            var oModel2 = oView.getModel();
            var oChamado = this.getChamadoData(); // Obtém os dados do chamado
            

            //Validações
            if (oChamado.AcaoSelecionada === "") {
                MessageToast.show("Ação é obrigatória.");
                return;
            }

            if (oChamado.ClienteSelecionado === "") {
                MessageToast.show("Cliente é obrigatório.");
                return;
            }

            if (oChamado.IdChamado === "") {
                MessageToast.show("Id do Chamado é obrigatório.");
                return;
            }

            var sEntityPath = oModel1.createKey("/FORM_CHSet", {
                TipoChamado: oChamado.TipoChamado,
                IdChamado: oChamado.IdChamado,
                Cliente: oChamado.Cliente,
                Acao: oChamado.Acao
            }); 

            oView.setBusy(true); // Define a view como ocupada
            oModel1.read(sEntityPath, {
                success: function (oResponse) {
                    //oView.setBusy(false); // Define a view como não ocupada
                    MessageToast.show("Chamado já existe. Verifique o Id do Chamado.");
                    console.log("Dados do chamado já existem:", oResponse);

                    if (oResponse.TipoChamado === oChamado.TipoChamado
                        && oResponse.IdChamado === oChamado.IdChamado 
                        && oResponse.Cliente === oChamado.Cliente
                        && oResponse.Acao === oChamado.Acao) {
                        // Se o Id do Chamado já existe, você pode optar por atualizar ou não
                        oView.setBusy(false); // Define a view como não ocupada
                        MessageToast.show("Chamado já existe com o Id: " + oChamado.IdChamado);
                       
                    }
                },
                error: function (oError) {
                    //oView.setBusy(false); // Define a view como não ocupada
                    //console.error("Erro ao ler os dados do chamado:", oError);
                    //MessageToast.show("Erro ao ler os dados do chamado.");

                    var oErrorDetails = JSON.parse(oError.responseText);
                    console.log(oErrorDetails.error.message.value);

                    // Verifica se a mensagem de erro é "Dados não encontrados" 
                    if(oErrorDetails.error.message.value === "Dados não encontrados") {
                        oModel1.create("/FORM_CHSet", oChamado, {
                            success: function (oResponse) {
                                oView.setBusy(false); // Define a view como não ocupada
                                MessageToast.show("Chamado salvo com sucesso!");
                                console.log("Dados do chamado salvos:", oResponse);
                            },
                            error: function (oError) {
                                oView.setBusy(false); // Define a view como não ocupada
                                MessageToast.show("Erro ao salvar chamado.");
                                console.error("Erro ao salvar chamado:", oError);
                            }
                        });
                    }
                }
            });

            this.onUpload();
        },
        
        onChangeUpload: function (oEvent) {
            var aFiles = oEvent.getParameter("files"); // Obtém os arquivos selecionados
            window.files = Array.from(aFiles); // Armazena os arquivos em uma variável global para depuração

        },

        onUpload: function (oEvent) { 
            var that = this;
            var oModel = this.getOwnerComponent().getModel();

            //Fazendo uma cópia dos arquivos selecionados
            if (!window.files || window.files.length === 0) {
                
                MessageToast.show("Nenhum arquivo selecionado.");
                return;

            } else {

                window.fileQueue = window.files.slice();
                MessageToast.show("Arquivos selecionados: " + window.fileQueue.length);
        
                this.sendFileToServerQueue(function() {
                //that.loadFileList();
            });
            }
            
        },

        loadFileList: function () { 
            var oModel = this.getOwnerComponent().getModel();
            var oView = this.getView();
            var oModel1 = oView.getModel("viewModel");

            oModel.read("/FORM_CHSet", {
                success: function (oData, oResponse) {
                    oModel1.setData(oData.results);
                }
            });
        },

        sendFileToServerQueue: async function (finishCallback) {
            var that = this;
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();
            var oFile = window.fileQueue.shift(); // Remove o primeiro arquivo da fila

            if (!oFile || oFile === undefined) {
                finishCallback();
                return;
            }

            this.loadFile(oFile, async function (oFile2) {
                var oModel2 = oView.getModel("viewModel"); // Obtém o modelo JSON da view
                var oChamado = oModel2.getData();

                var oDataFile = {
                    "Doknr": "", // Adicione este se ele for bindado
                    "Dokar": "", // Adicione este se ele for bindado
                    "FileName": "", // Adicione este se ele for bindado
                    "FileType": "", // Adicione este se ele for bindado
                    "Description": "", // Adicione este se ele for bindado
                    "Xstring": "", // Adicione este se ele for bindado
                }

                oView.setBusy(true); // Define a view como ocupada

                var fileName = oChamado.TipoChamado+"/"+oChamado.IdChamado+"/"+oChamado.Cliente+"/"+oChamado.Acao+"/"+oFile2.name;

                oDataFile.FileName = fileName; // Define o nome do arquivo no objeto do chamado
                //oDataFile.FileType = oFile2.type; // Define o tipo do arquivo no
                oDataFile.Description = "DMS referente ao chamado: " + oChamado.IdChamado; // Define a descrição do arquivo
                oDataFile.Dokar = 'SAT';

                try {
                    oDataFile.Xstring = await that.convertFileToBase64(oFile2); // Converte o arquivo para base64
                    
                } catch (error) {
                    oView.setBusy(false); // Define a view como não ocupada
                    console.error("Erro ao converter arquivo para base64:", error);
                    MessageToast.show("Erro ao converter arquivo para base64: " + oFile2.name);
                    return;
                }
                
                /*that.convertFileToBase64(oFile2, function (base64) {
                    console.log("Arquivo em base64:", base64);

                    oDataFile.Xstring = base64; // Define o conteúdo do arquivo em base64 no objeto do chamado
                });*/

                //oDataFile.Xstring = oFile2.content; // Define o conteúdo do arquivo no objeto do chamado
                
                oModel.create("/FILE_INPUTSet", oDataFile, { 
                    success: function (oResponse) {
                                oView.setBusy(false); // Define a view como não ocupada
                                MessageToast.show("DMS Criado com sucesso!");
                                console.log("Dados do chamado salvos:", oResponse);

                                // Chama recursivamente para enviar o próximo arquivo
                                that.sendFileToServerQueue(finishCallback);
                                
                                that.onClearPress(); // Limpa o formulário após o envio
                            },
                            error: function (oError) {
                                oView.setBusy(false); // Define a view como não ocupada
                                MessageToast.show("Erro ao criar DMS.");
                                console.error("Erro ao salvar chamado:", oError);
                            }
                });
                


            })

            /*this.loadFile(oFile, function (oFile2) {
                var csrfToken = oModel.getSecurityToken();

                var oModel2 = oView.getModel("viewModel"); // Obtém o modelo JSON da view
                var oChamado = oModel2.getData();

                

                oView.setBusy(true); // Define a view como ocupada

                //Usando ajax puro, pois o model não está funcionando com arquivos binários,
                //somente com texto. Parece um bug.
                //Existem outras formas de enviar arquivos, mas essa temos mais controle sobre todo o processo
                var fileName = oChamado.TipoChamado+"/"+oChamado.IdChamado+"/"+oChamado.Cliente+"/"+oChamado.Acao+"/"+oFile2.name;
                var xhr = new XMLHttpRequest();
                xhr.open("POST", "/sap/opu/odata/sap/ZBV_FORM_TM_SRV_01/FileSet", true);
                xhr.setRequestHeader("Content-Type", oFile2.type);
                xhr.setRequestHeader("Slug", encodeURIComponent(fileName)); // Define o nome do arquivo no cabeçalho Slug
                //xhr.setRequestHeader("Slug", encodeURIComponent(oFile2.name)); // Define o nome do arquivo no cabeçalho Slug
                xhr.setRequestHeader("x-csrf-token", csrfToken);
                xhr.onload = function () {
                    if (xhr.status === 201) {
                        oView.setBusy(false); // Define a view como não ocupada
                        that.sendFileToServerQueue(finishCallback); // Chama recursivamente para enviar o próximo arquivo
                    } else {
                        oView.setBusy(false); // Define a view como não ocupada
                        console.error("Erro ao enviar arquivo:", xhr.status, xhr.statusText);
                        MessageToast.show("Erro ao enviar arquivo: " + oFile2.name);
                    }
                    
                }
                xhr.send(oFile); // Envia o arquivo
                console.log(oFile);
                MessageToast.show("Arquivos enviados com sucesso!");
            });*/
        },
        
        loadFile: function (oFile, callback) {
            var reader = new FileReader();
            reader.onerror = function (e) {
                console.error("Erro ao ler o arquivo:", e);
                MessageToast.show("Erro ao ler o arquivo: " + oFile.name);
            };

            reader.onload = function (e) {
                var content = event.target.result;
                oFile.content = content; // Adiciona o conteúdo lido ao objeto do arquivo
                callback(oFile); // Chama o callback com o arquivo lido
            };
            reader.readAsArrayBuffer(oFile); // Lê o arquivo como ArrayBuffer
        },

        /*convertFileToBase64: function(file, callback) {
            const reader = new FileReader();

            reader.onload = function (event) {
                const base64String = event.target.result.split(',')[1]; // remove o prefixo "data:...;base64,"
                callback(base64String);
            };

            reader.onerror = function (error) {
                console.error("Erro ao ler o arquivo:", error);
            };

            reader.readAsDataURL(file); // lê como base64 com cabeçalho "data:..."
        }*/

        convertFileToBase64: function(file) {
            return new Promise(function(resolve, reject) {
                const reader = new FileReader();

                reader.onload = function(event) {
                const base64String = event.target.result.split(',')[1];
                resolve(base64String); // devolve o base64
                };

                reader.onerror = function(error) {
                reject(error);
                };

                reader.readAsDataURL(file);
            });
        }

    });
});
