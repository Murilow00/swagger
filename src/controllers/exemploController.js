import ExemploModel from '../models/ExemploModel.js';


/**
 * @typedef {object} ReqBodyExemplo
 * @property {string} nome
 * @property {boolean} estado.required
 * @property {number} preco.required
 */

/**
*POST /api/exemplos
* @tags Exemplos
* @summary Cria um novo registro de exemplo
* @description Endpoint responsavel por criar um novo exemplo no sistema web.
* Recebe os dados no corpo da requisição, valida os campos obrigatórios
* @param {ReqBodyExemplo} request.body.required
*
* @return 201 - Registro criado com sucesso
* @return 400 - Dados invalidos ou campos obrigatorios em branco
* @return 500 - Erro interno de servidor
*/
export const criar = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const { nome, estado, preco } = req.body;

        if (!nome){
            return res.status(400).json({ error: 'O campo "nome" é obrigatório!' });
        }
        if (preco === undefined || preco === null) {
            return res.status(400).json({ error: 'O campo "preco" é obrigatório!' });
        }

        const exemplo = new ExemploModel({ nome, estado, preco: parseFloat(preco) });
        const data = await exemplo.criar();

        return res.status(201).json({ message: 'Registro criado com sucesso!', data });
    } catch (error) {
        console.error('Erro ao criar:', error);
        return res.status(500).json({ error: 'Erro interno ao salvar o registro.' });
    }
};

/**
 * GET /api/exemplos
 * @tags Exemplos
 * @summary Lista todos os registros de exemplos
 * @description Endpoint responsavel por buscar todos os exemplos cadastrados no sistema, permite filtrar os resultados utilizando parametros de consulta (query params).
 * @param {string} nome.query
 * @param {boolean} estado.query
 * @param {number} preco.query
 *
 * @return 200 - Lista todos os registros
 * @return 400 - Bad request
 * @return 500 - Erro interno de servidor
 */
export const buscarTodos = async (req, res) => {
    try {
        const registros = await ExemploModel.buscarTodos(req.query);

        if (!registros || registros.length === 0) {
            return res.status(400).json({ message: 'Nenhum registro encontrado.' });
        }

        return res.status(200).json(registros);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registros.' });
    }
};


/**
 * GET /api/exemplos/{id}
 * @tags Exemplos
 * @summary Busca um registro de exemplo por id
 * @description Esse endpoint é responsavel por buscar um exemplo especifico pelo seu id
 * @param {interger} id.path.required
 *
 * @return 200 - Sucesso em buscar um exemplo com esse id
 * @return 400 - ID fornecido de maneira errada, não é um numero
 * @return 404 - Não existe ID com esse valor, registro não encontrado
 * @return 500 - Erro interno de servidor
  */
export const buscarPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const exemplo = await ExemploModel.buscarPorId(parseInt(id));

        if (!exemplo) {
            return res.status(404).json({ error: 'Registro não encontrado.' });
        }

        return res.status(200).json({ data: exemplo });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registro.' });
    }
};

/**
 * PUT /api/exemplos/{id}
 * @tags Exemplos
 * @summary Atualiza um registro de exemplo, esse registro é o de mesmo id
 * @description Esse endpoint é responsavel por buscar um exemplo especifico pelo seu id e deixa-lo disponivel para ser atualizado com novas informações
 * @param {interger} id.path.required
 * @param {ReqBodyExemplo} request.body.required
 * @return 200 - Sucesso em atualizar um exemplo com esse id
 * @return 400 - ID fornecido de maneira errada, não é um numero ou esse pedido quebra alguma regra de negocio
 * @return 404 - Não existe ID com esse valor, registro não encontrado
 * @return 500 - Erro interno de servidor
  */

export const atualizar = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const exemplo = await ExemploModel.buscarPorId(parseInt(id));

        if (!exemplo) {
            return res.status(404).json({ error: 'Registro não encontrado para atualizar.' });
        }

        if (req.body.nome !== undefined) {
            exemplo.nome = req.body.nome;
        }
        if (req.body.estado !== undefined) {
            exemplo.estado = req.body.estado;
        }
        if (req.body.preco !== undefined) {
            exemplo.preco = parseFloat(req.body.preco);
        }

        const data = await exemplo.atualizar();

        return res.status(200).json({ message: `O registro "${data.nome}" foi atualizado com sucesso!`, data });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

/**
 * DELETE /api/exemplos/{id}
 * @tags Exemplos
 * @summary Deleta um registro de exemplo, com o id fornecido
 * @description Esse endpoint é responsavel por deletar um exemplo de mesmo id
 * @param {interger} id.path.required
 *
 * @return 200 - Sucesso em deletar um exemplo com esse id
 * @return 400 - ID fornecido de maneira errada, não é um numero
 * @return 404 - Não existe ID com esse valor, registro não encontrado
 * @return 500 - Erro interno de servidor
  */

export const deletar = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const exemplo = await ExemploModel.buscarPorId(parseInt(id));

        if (!exemplo) {
            return res.status(404).json({ error: 'Registro não encontrado para deletar.' });
        }

        await exemplo.deletar();

        return res.status(200).json({ message: `O registro "${exemplo.nome}" foi deletado com sucesso!`, deletado: exemplo });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};
