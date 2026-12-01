import './AdmProdutos.css'
import iconJacquin from "../../assets/img/icon_jacquin.png"
import Dialog from '../../components/dialog/Dialog'
import { useEffect, useState, type FormEvent } from 'react'
import type { ProdutoRequest, Produto } from '../../types/Produto'
import type { Categoria } from '../../types/Categoria'
import produtoService from '../../services/produtoService'
import categoriaService from '../../services/categoriaService'

const formularioVazio: ProdutoRequest = {
    nome: '',
    descricaoCurta: '',
    descricaoLonga: '',
    precoPorKg: 0,
    ativo: true,
    imagem: '',
    categoriaIds: []
}

function AdmProdutos() {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [formulario, setFormulario] = useState<ProdutoRequest>(formularioVazio)
    const [arquivo, setArquivo] = useState<File | null>(null);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [excluindo, setExcluindo] = useState<Produto | null>(null);
    const [alterandoAtivo, setAlterandoAtivo] = useState<Produto | null>(null);
    const [atualizandoAtivo, setAtualizandoAtivo] = useState(false);
    const [erroAtivo, setErroAtivo] = useState("");
    const [mensagemAtivo, setMensagemAtivo] = useState("");
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (!sessionStorage.getItem('token')) return;
        Promise.all([produtoService.listar(), categoriaService.listar()])
            .then(([lista, categoriasAPI]) => {
                setProdutos(lista);
                setCategorias(categoriasAPI);
            })
            .catch(() => setErro("Não foi possível carregar os dados."))
    }, [])

    function alterarCategoria(id: number) {
        setFormulario(atual => ({
            ...atual,
            categoriaIds: atual.categoriaIds.includes(id)
                ? atual.categoriaIds.filter(valor => valor !== id)
                : [...atual.categoriaIds, id]
        }))
    }

    function limparFormulario() {
        setFormulario(formularioVazio);
        setArquivo(null);
        setEditandoId(null)
        const campoArquivo = document.getElementById('img') as HTMLInputElement | null
        if (campoArquivo) campoArquivo.value = '';
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setMensagem('');

        if (formulario.categoriaIds.length === 0) {
            setErro("Selecione ao menos um categoria.")
            return;
        }
        setSalvando(true);

        try {
            const dados = {
                ...formulario, nome: formulario.nome.trim(),
                descricaoCurta: formulario.descricaoCurta.trim(),
                descricaoLonga: formulario.descricaoLonga.trim(),
                imagem: formulario.imagem.trim()
            };

            if (editandoId === null) {
                if (!arquivo) {
                    setErro("Selecione uma imagem para cadastrar o produto");
                    return;
                }
                const novo = await produtoService.cadastrar(dados, arquivo);
                setProdutos(anteriores => [...anteriores, novo]);
                setMensagem('Produto Cadastrado!');
            }
            limparFormulario();
        } catch {
            setErro("Não foi possível salvar o produto!")
        } finally {
            setSalvando(false);
        }
    }

    async function excluir() {
        if (!excluindo) return;
        try {
            await produtoService.excluir(excluindo.id);
            setProdutos(anteriores => anteriores.filter(item => item.id !== excluindo.id))
            if (editandoId === excluindo.id) limparFormulario();
            setMensagem("Produto excluído.");
            setErro('')
        } catch {
            setErro("Não foi possível exluir o produto");
        } finally {
            setExcluindo(null);
        }
    }

    async function confirmarAlteracaoAtivo() {
        if(!alterandoAtivo || atualizandoAtivo) return;
        const {id, ...dados} = alterandoAtivo;
        setAtualizandoAtivo(true);
        setErroAtivo("");
        setMensagemAtivo("");
        try{
            const atualizado = await produtoService.atualizar(id, {...dados, ativo: !dados.ativo})
            setProdutos(anteriores => anteriores.map(item => item.id === id ? atualizado : item))
            setMensagemAtivo(`Produto ${atualizado.ativo ? 'ativado' : 'inativado'}.`)
        }catch{
            setErroAtivo("Não foi possível alterar o status do produto.")
        }finally{
            setAtualizandoAtivo(false);
            setAlterandoAtivo(null);
        }
    }

    return (
        <main>
            <h1>Pagina administrativa - bolos do Jacquin</h1>
            <section className="cad_produtos">
                <div className="container cad_container">
                    <img className="icon_jacquin" src={iconJacquin} alt="" />
                    <div className="box_h2">
                        <h2>Cadastro de Produtos</h2>
                        <span>Enregistrement du Produit</span>
                        <hr />
                    </div>
                    <form onSubmit={salvar}>
                        <div className="inputs_form">
                            <div className="form_coluna1">
                                <div className="linha_form lf_coluna">
                                    <label htmlFor="">nome</label>
                                    <input
                                        placeholder="Ex: Opera Éternelle"
                                        type="text"
                                        value={formulario.nome}
                                        onChange={evento => setFormulario({ ...formulario, nome: evento.target.value })}
                                    />
                                </div>
                                <div className="linha_form lf_linha">
                                    <div className="input_cat lf_coluna">
                                        <label htmlFor="">categorias</label>
                                        {categorias.map(categoria =>
                                            <label key={categoria.id}>
                                                <input
                                                    type='checkbox'
                                                    checked={formulario.categoriaIds.includes(categoria.id)}
                                                    onChange={() => alterarCategoria(categoria.id)}></input>
                                                {categoria.nome}
                                            </label>
                                        )}
                                    </div>
                                    <div className="input_img lf_coluna">
                                        <span>imagem</span>
                                        <label htmlFor="img">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                                {/*! Font Awesome Pro 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2026 Fonticons, Inc. */}
                                                <path
                                                    fill="currentColor"
                                                    d="M336 118.6L336 400C336 408.8 328.8 416 320 416C311.2 416 304 408.8 304 400L304 118.6L219.3 203.3C213.1 209.5 202.9 209.5 196.7 203.3C190.5 197.1 190.5 186.9 196.7 180.7L308.7 68.7C314.9 62.5 325.1 62.5 331.3 68.7L443.3 180.7C449.5 186.9 449.5 197.1 443.3 203.3C437.1 209.5 426.9 209.5 420.7 203.3L336 118.6zM256 384L160 384C142.3 384 128 398.3 128 416L128 480C128 497.7 142.3 512 160 512L480 512C497.7 512 512 497.7 512 480L512 416C512 398.3 497.7 384 480 384L384 384L384 352L480 352C515.3 352 544 380.7 544 416L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 416C96 380.7 124.7 352 160 352L256 352L256 384zM416 448C416 434.7 426.7 424 440 424C453.3 424 464 434.7 464 448C464 461.3 453.3 472 440 472C426.7 472 416 461.3 416 448z"
                                                />
                                            </svg>
                                        </label>
                                        <input
                                            type="file"
                                            name="img"
                                            id="img"
                                            accept="image/png,image/jpeg,image/webp,image/gif"
                                            onChange={evento =>
                                                setArquivo(evento.target.files?.[0] ?? null)
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="linha_form lf_coluna">
                                    <label htmlFor="">descrição curta</label>
                                    <textarea
                                        placeholder="Ex: O clássico parisiense: café arábica, chocolate amargo e biscuit joconde."
                                        name=""
                                        id=""
                                        rows={2}
                                        value={formulario.descricaoCurta}
                                        onChange={evento => setFormulario({ ...formulario, descricaoCurta: evento.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form_coluna2">
                                <div className="linha_form lf_linha">
                                    <div className="input_valor lf_coluna">
                                        <label htmlFor="produto-preco">valor por quilo</label>
                                        <input
                                            type="text"
                                            id="produto-preco"
                                            min="0"
                                            step="0.01"
                                            value={formulario.precoPorKg}
                                            onChange={evento =>
                                                setFormulario({
                                                    ...formulario, precoPorKg: Number(evento.target.value)
                                                })}
                                            required
                                        />
                                    </div>
                                    <div className="input_ativo lf_coluna">
                                        <label htmlFor="produto-ativo">ativo</label>
                                        <input
                                            type="checkbox"
                                            id="produto-ativo"
                                            checked={formulario.ativo}
                                            onChange={evento => setFormulario({ ...formulario, ativo: evento.target.checked })} />
                                    </div>
                                </div>
                                <div className="linha_form lf_coluna">
                                    <label htmlFor="produto-longa">descrição longa</label>
                                    <textarea
                                        id="produto-longa"
                                        rows={7}
                                        placeholder="Ex: Um ícone da patisserie francesa, o Gâteau Opéra é uma celebração de texturas e sabores intensos. Composto por camadas finíssimas de biscuit joconde embebido em xarope de café, entrelaçadas com um sedoso creme de manteiga de café e ganache de chocolate belga 70%. Cada fatia é uma viagem sensorial à Belle Époque de Paris."
                                        value={formulario.descricaoLonga}
                                        onChange={evento => setFormulario({ ...formulario, descricaoLonga: evento.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                        {erro && <p role='alert'>{erro}</p>}
                        {mensagem && <p role='status'>{mensagem}</p>}
                        <button
                            type='submit'
                            disabled={salvando}
                        >
                            {salvando ? "salvando..." : "salvar alterações"}
                        </button>
                    </form>
                </div>
            </section>
            <section className="list_produtos">
                <div className="container list_container">
                    <div className="box_h2">
                        <h2>Lista de Produtos</h2>
                        <span>Liste des Produits</span>
                        <hr />
                    </div>
                    {erroAtivo && <p role='alert'>{erroAtivo}</p>}
                    {mensagemAtivo && <p role='status'>{mensagemAtivo}</p>}
                    <table>
                        <thead>
                            <tr>
                                <th>nome</th>
                                <th>categorias</th>
                                <th>descrição</th>
                                <th>opções</th>
                            </tr>
                        </thead>
                        <tbody>
                            {produtos.map(produto =>
                                <tr key={produto.id}>
                                    <td data-cell="nome">{produto.nome}</td>
                                    <td data-cell="categorias">{
                                        produto.categoriaIds.map(id => categorias.find(categoria => categoria.id === id)?.nome ?? id).join(', ')}</td>
                                    <td data-cell="descrição">
                                        {produto.descricaoCurta}
                                    </td>
                                    <td data-cell="opções">
                                        <button type='button' style={{ background: "none", border: "none" }} onClick={() => setExcluindo(produto)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                                {/*! Font Awesome Pro 7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2026 Fonticons, Inc. */}
                                                <path
                                                    fill="currentColor"
                                                    d="M256.5 91.4C258.5 84.6 264.8 80 271.8 80L368.2 80C375.3 80 381.5 84.6 383.5 91.4L394.5 128L245.5 128L256.5 91.4zM212.1 128L112 128C103.2 128 96 135.2 96 144C96 152.8 103.2 160 112 160L528 160C536.8 160 544 152.8 544 144C544 135.2 536.8 128 528 128L427.9 128L414.2 82.2C408.1 61.9 389.4 48 368.2 48L271.8 48C250.6 48 231.9 61.9 225.8 82.2L212.1 128zM128 208L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 208L480 208L480 512C480 529.7 465.7 544 448 544L192 544C174.3 544 160 529.7 160 512L160 208L128 208zM240 272C240 263.2 232.8 256 224 256C215.2 256 208 263.2 208 272L208 464C208 472.8 215.2 480 224 480C232.8 480 240 472.8 240 464L240 272zM336 272C336 263.2 328.8 256 320 256C311.2 256 304 263.2 304 272L304 464C304 472.8 311.2 480 320 480C328.8 480 336 472.8 336 464L336 272zM432 272C432 263.2 424.8 256 416 256C407.2 256 400 263.2 400 272L400 464C400 472.8 407.2 480 416 480C424.8 480 432 472.8 432 464L432 272z"
                                                />
                                            </svg>
                                        </button>
                                        <input 
                                            type='checkbox'
                                            checked={produto.ativo}
                                            disabled={atualizandoAtivo}
                                            onChange={() => setAlterandoAtivo(produto)}
                                        />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
            <Dialog
                title='Excluir Produto'
                mostrar={excluindo !== null}
                mensagem={`Tem certeza que quer excluir ${excluindo?.nome}?`}
                textoConfirmar='Excluir'
                textoCancelar='Cancelar'
                aoConfirmar={excluir}
                aoFechar={() => setExcluindo(null)}
            />
            <Dialog
                title={`${alterandoAtivo?.ativo ? 'Inativar' : 'Ativar'} Produto`}
                mostrar={alterandoAtivo !== null}
                mensagem='Confirme a alteração de status do produto.'
                textoConfirmar={alterandoAtivo?.ativo ? "Inativar" : "Ativar"}
                textoCancelar='Cancelar'
                aoConfirmar={confirmarAlteracaoAtivo}
                aoFechar={() => {
                    if(!atualizandoAtivo) setAlterandoAtivo(null)
                }}
            />
        </main>

    )
}

export default AdmProdutos