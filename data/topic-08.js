// data/topic-08.js —— 专题 8：Machine Learning
// 8 个知识点 + 6 个任务。在线运行时（Pyodide）自带 scikit-learn 1.4.2，任务均可真跑；
// 本机手动模式需先 pip install scikit-learn。
window.CONTENT = window.CONTENT || {};

window.CONTENT['ml'] = {
  id: 'ml',
  title: '机器学习入门',
  subtitle: '从「人写规则」到「数据找规则」：六个经典模型、一条训练流程、四个评估指标。',

  why: '你迟早会遇到「规则写不完」的任务：判断一张图里有没有缺陷，缺陷长什么样根本列不全。机器学习的思路是把历史上标注过的样本喂给模型，让它自己找边界。但用错比不用更危险：拿测试集调参、只看准确率不看召回率、把过拟合当成「模型很强」，都会让线上效果和报告差出一大截。这一章就是把这些坑一次讲清。',
  role: '阶段 2 的核心。前面数学专题给了你导数、向量、概率这些工具，这里第一次把它们拼成完整流程；后面 PyTorch、CNN 只是把模型换成神经网络，训练/验证/测试、过拟合、评估指标这些骨架一模一样。',
  prereq: '会 NumPy 和 pandas 的基本操作，知道均值、方差、矩阵乘法是什么；会用 matplotlib 画散点图看数据。不需要任何机器学习经验。',
  outcome: '能独立完成一个监督学习任务：切分数据、选模型、训练、用混淆矩阵和 F1 报告结果；能判断模型是过拟合还是欠拟合；能用交叉验证选超参数；能解释为什么不能拿测试集调参。',

  knowledge: [
    {
      id: 'k01',
      title: '机器学习是什么',
      concept: '机器学习不是写规则，而是给样本、让算法自己找一组参数，使模型在没见过的数据上也尽量准。',
      explain: '传统程序是「人写规则」：如果长度小于 10 判为不合格。规则一多就互相打架，而且很多问题根本写不出规则——「这张图里有没有划痕」你没法用 if 描述。机器学习的做法是反过来：给人标注好的样本（图 + 有没有划痕），让算法去找一个函数，把这个映射拟合出来。它有两个前提：一是历史数据能代表未来（数据分布不能变），二是样本要够多够全（没见过的情况它也不会）。所以「机器学习」的瓶颈往往不在算法，而在数据质量与标注一致性。',
      scenario: '质检要区分「合格/不合格」纤维。规则式写法是长度、宽度、强度各定几个阈值，组合爆炸还总有漏网；换成给 2000 条标注样本训练一个分类器，边界由数据自己定。',

      code: `from sklearn.tree import DecisionTreeClassifier
X = [[1], [2], [3], [10], [11]]
y = [0, 0, 0, 1, 1]
model = DecisionTreeClassifier(max_depth=1).fit(X, y)
print(model.predict([[2], [10]]))
print("学到的阈值:", model.tree_.threshold[0])`,
      codeWalk: [
        '第 1 行：从 sklearn 里拿一个最简单的决策树分类器。',
        '第 2 行：五个样本，每个只有一维特征，值是 1、2、3、10、11。',
        '第 3 行：标签，前三个 0、后两个 1——数据本身就是「小于 5 是 0」的规律。',
        '第 4 行：限制深度为 1，也就是只允许切一刀；fit 让树自己去找切在哪。',
        '第 5 行：拿两个新样本预测，得到 [0 1]，和人的直觉一致。',
        '第 6 行：把树学到的阈值打印出来是 6.5，正好落在 3 和 10 中间——这就是「从数据里找规则」。'
      ],

      pitfalls: [
        '以为模型能处理没见过的分布：训练集全是 A 厂的数据，拿去判断 B 厂必然翻车。',
        '样本太少就上复杂模型：几十条数据训练深度网络，只会记住样本，毫无泛化能力。',
        '把「准确率高」当成「模型可用」：类别不平衡时 99% 的准确率可能只是全猜多数类。'
      ],
      confusions: [
        '机器学习与深度学习：后者是前者的一种（用神经网络做函数），不是并列关系。',
        '模型与算法：模型是「学到的函数」，算法是「怎么学」。'
      ],
      checklist: [
        '能说清「写规则」和「学规则」的区别与各自适用场景。',
        '能说出机器学习成立的两个前提（数据代表性、样本量）。',
        '知道模型只在训练分布内可靠。'
      ],
      quiz: [
        {
          q: '机器学习与手写规则最本质的区别是？',
          options: [
            '机器学习不需要数据',
            '规则由数据自动学出来，而不是人一条条写',
            '机器学习一定更准',
            '手写规则不能处理数值'
          ],
          answer: 1,
          explain: '核心是从样本中拟合映射；「一定更准」不成立，数据差时模型也会错。'
        },
        {
          q: '训练数据只有 A 厂的样本，模型拿去判断 B 厂，最可能？',
          options: ['效果一样好', '因为数据分布不同，效果明显下降', '训练时间变长', '自动适配'],
          answer: 1,
          explain: '模型只学到了 A 厂的特征分布，分布一变就不适用，这是最常见的线上翻车原因。'
        }
      ]
    },

    {
      id: 'k02',
      title: '监督 vs 无监督',
      concept: '监督学习用带标签的数据学「输入→答案」；无监督没有标签，只能找结构（聚类、降维）。',
      explain: '有标签就是每条样本都告诉你正确答案：这张图是猫、这根纤维不合格。监督学习学的就是这个对应关系，分类（离散标签）和回归（连续值）都属于它。没标签时你没法教它「正确答案」，只能让它自己找规律：把相似的样本聚成簇（聚类），或者把高维数据压到二维看结构（降维）。判断用哪种很简单——你手上有没有 y。有 y 又有明确的预测目标，用监督；只有 x、想先看看数据能分成几堆，用无监督。实战里无监督常用来做数据探索和特征压缩，真正上线的预测任务大多还是监督。',
      scenario: '一万条未标注的纤维图像，先做无监督聚类看看能自然分成几类——如果聚出 5 类而你以为只有 2 类，说明标注规范可能有问题。这一步经常在正式训练之前做。',

      code: `from sklearn.datasets import load_iris
from sklearn.cluster import KMeans
X, y = load_iris(return_X_y=True)
km = KMeans(n_clusters=3, n_init=10, random_state=42).fit(X)
print("有标签:", X.shape, "类别数:", len(set(y)))
print("无监督聚类中心:", km.cluster_centers_.shape)`,
      codeWalk: [
        '第 1 行：导入鸢尾花数据集（150 条、4 个特征、3 个类别）。',
        '第 2 行：导入 KMeans 聚类器。',
        '第 3 行：return_X_y=True 直接拿到特征矩阵和标签；这里两种学习都能演示。',
        '第 4 行：用 KMeans 做无监督聚类，告诉它分 3 堆，它不看标签自己找中心。',
        '第 5 行：有标签场景下你知道 4 维特征、3 个类别，可以算准确率。',
        '第 6 行：聚类中心是 (3, 4)——3 个簇、每个簇 4 维，无监督给的是结构而不是答案。'
      ],

      pitfalls: [
        '把聚类结果当分类标签用：聚类只保证「簇内相似」，簇的编号和真实类别没有对应关系。',
        '有标签却去做聚类：白扔了监督信息，效果通常不如直接训练分类器。',
        'KMeans 不设 n_init/random_state：每次跑出来的簇不一样，结果没法复现。'
      ],
      confusions: [
        '分类与聚类：前者有标签、学决策边界；后者无标签、按相似度分组。',
        '降维与特征选择：前者生成新特征（PCA），后者从原特征里挑子集。'
      ],
      checklist: [
        '能根据「有没有 y」判断该用监督还是无监督。',
        '能说出分类与回归的区别（离散 vs 连续）。',
        '知道聚类结果不能直接当标签用。'
      ],
      quiz: [
        {
          q: '手上只有 5000 条特征、没有任何标签，想做「把相似的挑出来」，应该用？',
          options: ['监督分类', '无监督聚类', '线性回归', '逻辑回归'],
          answer: 1,
          explain: '没有 y 就没法算损失、没法监督，只能用聚类找结构。'
        },
        {
          q: '下面哪个是回归任务？',
          options: ['判断邮件是否垃圾', '预测明天销量', '把客户分成 3 群', '识别图片里的数字'],
          answer: 1,
          explain: '销量是连续值，属于回归；分类任务输出离散类别。'
        }
      ]
    },

    {
      id: 'k03',
      title: '训练 / 验证 / 测试集',
      concept: '训练集调参数、验证集选超参数、测试集只在最后评估一次；用测试集调参等于作弊（数据泄漏）。',
      explain: '模型在见过的数据上表现好是必然的，你真正关心的是「没见过的新数据上准不准」。所以要把数据切成三份：训练集用来拟合参数，验证集用来比较不同超参数（比如树深、正则强度），测试集锁起来，只在最后报告成绩。为什么不能拿测试集调参？因为一旦你根据测试成绩反复改模型，测试集的信息就渗进了模型，报告的分数会虚高，上线后必然掉——这叫数据泄漏。还有个隐蔽版本：特征里混进了标签的衍生信息（比如「是否已赔付」用来预测「是否出险」），训练分数漂亮得离谱，线上直接失效。',
      scenario: '调随机森林的树深，你在验证集上试了 2、3、5、8，选验证分数最高的。测试集只在最后跑一次，得到 0.94——这个数字才是能写进报告、能对外承诺的。',

      code: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
X, y = load_breast_cancer(return_X_y=True)
X_tmp, X_test, y_tmp, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
X_tr, X_val, y_tr, y_val = train_test_split(X_tmp, y_tmp, test_size=0.25, random_state=42)
print("训练:", len(y_tr), "验证:", len(y_val), "测试:", len(y_test))`,
      codeWalk: [
        '第 1 行：导入乳腺癌数据集（569 条）。',
        '第 2 行：导入切分函数。',
        '第 3 行：拿到特征和标签。',
        '第 4 行：先切出 20% 做测试集，锁起来不动。',
        '第 5 行：剩下的 80% 再切成训练 / 验证（验证占 25%，即全量的 20%）。',
        '第 6 行：341 / 114 / 114——比例是 6:2:2，训练集最大，验证与测试各占两成。'
      ],

      pitfalls: [
        '用测试集调参：每调一次看一眼测试分数，测试集就不再「没见过」，报告分数失真。',
        '切分时不打乱：数据按时间或类别排序时，切出来的训练集和测试集分布完全不同。',
        '类别不平衡时不做分层：随机切可能让某一类在测试集里只剩几条，指标毫无意义。'
      ],
      confusions: [
        '验证集与测试集：前者参与「选模型」，后者只参与「报告成绩」，职责不能混。',
        '数据泄漏与过拟合：前者是信息从测试集漏进训练过程，后者是模型记住了训练集噪声，症状相似但成因不同。'
      ],
      checklist: [
        '能说清三份数据各自的用途。',
        '能解释为什么用测试集调参是作弊。',
        '会在类别不平衡时加 stratify。'
      ],
      quiz: [
        {
          q: '反复用测试集分数来挑模型，会导致？',
          options: [
            '测试分数更可信',
            '测试集信息泄漏，报告分数虚高',
            '训练速度变快',
            '模型自动变简单'
          ],
          answer: 1,
          explain: '测试集一旦参与选择，它就不再是「未见数据」，报出的分数会高估真实效果。'
        },
        {
          q: '验证集的作用是？',
          options: ['训练模型参数', '比较不同超参数、选模型', '最终对外报告成绩', '增加样本量'],
          answer: 1,
          explain: '参数由训练集拟合，超参数由验证集挑选，测试集只做最终评估。'
        }
      ]
    },

    {
      id: 'k04',
      title: '线性回归与最小二乘',
      concept: '线性回归假设 y = Xw + b，用最小二乘找一组 w 使预测值与真实值的平方误差之和最小。',
      explain: '线性回归是最简单的「学习」：你假设输出是输入的线性组合，剩下的事就是找系数。为什么用平方误差而不是绝对误差？因为平方可导、有闭式解，而且对大误差惩罚更重——这既是优点（对明显错误的预测更敏感），也是缺点（对异常值敏感，一个离群点能把整条线拉歪）。sklearn 的 LinearRegression 直接用最小二乘闭式解，不用迭代，所以快且稳定。评估时看两个数：MSE 是误差的平方均值（量纲是 y 的平方，不好解释），R² 是「模型解释了目标多少比例的方差」，1 完美、0 等于只用均值瞎猜、负数说明还不如瞎猜。',
      scenario: '预测纤维强度：给长度、宽度、温度，回归出一个强度值。R²=0.45 说明特征只解释了 45% 的变化，剩下的可能来自没采到的工艺参数——这个数字本身就是一条结论。',

      code: `import numpy as np
from sklearn.linear_model import LinearRegression
X = np.array([[1], [2], [3], [4]], dtype=float)
y = np.array([2, 4, 6, 8], dtype=float)
model = LinearRegression().fit(X, y)
print(round(float(model.coef_[0]), 3), round(float(model.intercept_), 3))`,
      codeWalk: [
        '第 1 行：导入 numpy，用来构造数组。',
        '第 2 行：导入线性回归模型。',
        '第 3 行：四个样本，每个一个特征；注意 X 必须是二维的 (n_samples, n_features)。',
        '第 4 行：标签 y = 2x，一条完美的直线。',
        '第 5 行：fit 找出使平方误差最小的系数——闭式解，一步到位。',
        '第 6 行：斜率 2.0、截距 0.0，和真实规律完全一致。'
      ],

      pitfalls: [
        'X 传成一维：sklearn 要求二维特征矩阵，一维会报 Expected 2D array。',
        '用线性回归拟合明显非线性的数据：R² 很低不是「模型没训练好」，是假设本身错了。',
        '不看异常值：最小二乘对离群点极敏感，一个错标样本能把斜率带偏。'
      ],
      confusions: [
        'MSE 与 R²：前者是绝对误差（有量纲），后者是相对解释力（无量纲，越接近 1 越好）。',
        '线性回归与逻辑回归：名字都带回归，但后者是分类模型，输出被 sigmoid 压到 0~1。'
      ],
      checklist: [
        '能写出线性回归的假设形式并解释最小二乘在最小化什么。',
        '能读懂 MSE 和 R²，并说出 R² 为负意味着什么。',
        '知道特征矩阵必须是二维的。'
      ],
      quiz: [
        {
          q: 'R² = 0 意味着？',
          options: [
            '预测完全正确',
            '模型的效果和「永远预测均值」一样',
            '模型训练失败',
            '数据没有特征'
          ],
          answer: 1,
          explain: 'R² 衡量「比用均值瞎猜好多少」，0 就是没有改进，负数表示还不如均值。'
        },
        {
          q: '最小二乘在最小化什么？',
          options: ['预测值的和', '预测值与真实值差的平方和', '特征的数量', '训练时间'],
          answer: 1,
          explain: '残差平方和最小，这就是「最小二乘」这个名字的由来。'
        }
      ]
    },

    {
      id: 'k05',
      title: '逻辑回归与 sigmoid',
      concept: '逻辑回归用 sigmoid 把线性输出压成 0~1 的概率，以 0.5 为界做二分类；训练目标是最大化似然（最小化交叉熵）。',
      explain: '逻辑回归名字骗人，它是分类模型。结构很简单：先算 z = Xw + b，再用 sigmoid(z) = 1/(1+e^(−z)) 把任意实数压到 (0,1)。输出被解释成「属于正类的概率」，0.5 就是决策边界——z=0 的那条线。为什么不用线性回归直接卡阈值？因为线性输出没有概率含义，也没法用交叉熵这种更适合分类的损失。训练时它最大化「把正样本判成正类」的似然，等价于最小化交叉熵。它的好处是可解释：每个特征的系数就是「该特征每增加一个单位，对数几率变化多少」，所以在风控、医疗这类需要解释的场景里仍然常用。',
      scenario: '判断一笔交易是否欺诈：输出 0.87 表示「87% 概率是欺诈」。业务可以按风险偏好挪阈值——宁可多查（阈值 0.3）还是少打扰（阈值 0.7），这是模型之外的产品决策。',

      code: `import numpy as np
z = np.array([-2.0, -1.0, 0.0, 1.0, 2.0])
prob = 1 / (1 + np.exp(-z))
print(np.round(prob, 3))
print("判定为 1 的点数:", int((prob > 0.5).sum()))`,
      codeWalk: [
        '第 1 行：导入 numpy。',
        '第 2 行：五个线性输出 z，从 −2 到 2，跨过决策边界 0。',
        '第 3 行：sigmoid 公式 1/(1+e^−z)，把每个 z 压成概率。',
        '第 4 行：打印概率 [0.119 0.269 0.5 0.731 0.881]，越大的 z 越接近 1。',
        '第 5 行：以 0.5 为界判断，只有 z=1 和 z=2 两个被判为正类。'
      ],

      pitfalls: [
        '把输出当「分数」排序而不校准：sigmoid 输出在两端很饱和，0.99 和 0.999 的差异不代表风险差 10 倍。',
        '阈值永远用 0.5：业务代价不对称时（漏检比误检严重得多），应该下调阈值提高召回。',
        '用准确率评估不平衡数据：正类只占 2% 时，全判负也有 98% 准确率。'
      ],
      confusions: [
        '逻辑回归与线性回归：前者输出概率、用交叉熵；后者输出连续值、用平方误差。',
        '决策边界与阈值：边界是 z=0 的超平面（模型学出来的），阈值是你按业务调的。'
      ],
      checklist: [
        '能写出 sigmoid 公式并解释它把值压到了哪。',
        '能说清 0.5 阈值和「决策边界」的关系。',
        '知道阈值可以按业务代价调整。'
      ],
      quiz: [
        {
          q: 'sigmoid 函数的作用是？',
          options: [
            '把任意实数压到 (0, 1) 区间',
            '把负数变成正数',
            '计算类别数量',
            '对特征做归一化'
          ],
          answer: 0,
          explain: 'sigmoid 输出可解释为概率；归一化是另一回事（把特征缩放到固定范围）。'
        },
        {
          q: '漏检代价远高于误检时，应该？',
          options: ['提高阈值', '降低阈值以提高召回', '保持 0.5', '换回归模型'],
          answer: 1,
          explain: '降低阈值会让更多样本被判为正类，召回上升、精确率下降，符合「宁可多查」的业务目标。'
        }
      ]
    },

    {
      id: 'k06',
      title: '决策树与随机森林',
      concept: '决策树用一串 if-else 把特征空间切成矩形区域；随机森林训练很多棵不同的树再投票，用「群体」抵消单棵树的方差。',
      explain: '决策树的逻辑和人做判断很像：先看最重要的特征，切一刀，再在两边各自继续切。它不需要特征缩放、能处理非线性、可解释性强（可以画出来）。但它极容易过拟合：不限制深度就会一直切到每个叶子只有一个样本，训练集 100% 正确，测试集一塌糊涂。随机森林的思路是「三个臭皮匠」：对数据做有放回抽样、每次分裂只考虑随机一部分特征，训练几百棵树，最后投票。因为每棵树看到的样本和特征都不同，它们的错误不完全相关，平均之后方差大幅下降——这就是它比单棵树稳的原因。代价是可解释性变差，模型也更大。',
      scenario: '工业质检里单棵决策树能把规则讲给产线工人听，但换个批次就掉点；随机森林准确率高 3-5 个点但说不清依据。要交付给谁，决定了你选哪个。',

      code: `from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
X, y = load_iris(return_X_y=True)
t = cross_val_score(DecisionTreeClassifier(random_state=0), X, y, cv=5)
f = cross_val_score(RandomForestClassifier(n_estimators=50, random_state=0), X, y, cv=5)
print(round(t.mean(), 3), round(f.mean(), 3))`,
      codeWalk: [
        '第 1 行：导入鸢尾花数据。',
        '第 2 行：导入交叉验证工具，比单次划分更可靠。',
        '第 3 行：导入单棵决策树。',
        '第 4 行：导入随机森林。',
        '第 5 行：拿到特征和标签。',
        '第 6 行：5 折交叉验证评估单棵树，返回 5 个分数。',
        '第 7 行：同样评估 50 棵树的森林。',
        '第 8 行：打印两个平均分：这里都是 0.96，森林不一定更高，但多次运行的波动更小。'
      ],

      pitfalls: [
        '不限制树深：单棵树在训练集上必然 100%，看起来很强其实是背下来了。',
        '以为森林一定比树准：数据量很小或噪声很大时，森林也可能不如一棵调好的树。',
        '忽略 random_state：不固定种子，两次跑出来的分数不一样，没法比较。'
      ],
      confusions: [
        '随机森林与 boosting：前者并行训练、投票、降方差；后者串行训练、逐步纠错、降偏差。',
        '特征重要性：树模型能给出重要性排序，但不代表因果，也不代表去掉它模型就会变差。'
      ],
      checklist: [
        '能画出一棵小决策树的判断流程。',
        '能解释单棵树为什么容易过拟合、森林为什么更稳。',
        '知道树模型不需要特征标准化。'
      ],
      quiz: [
        {
          q: '随机森林比单棵决策树更稳，主要原因是？',
          options: [
            '树更多所以训练更慢',
            '多棵在不同子样本上训练的树投票，降低了方差',
            '森林不会过拟合',
            '森林用了更深的树'
          ],
          answer: 1,
          explain: 'Bagging + 随机特征让各棵树的错误不完全相关，平均后方差下降；森林仍然可能过拟合。'
        },
        {
          q: '不限制 max_depth 的单棵决策树，训练集准确率通常是？',
          options: ['接近 50%', '接近 100%', '一定低于测试集', '无法计算'],
          answer: 1,
          explain: '树可以一直切到每个叶子只剩一个样本，训练集必然拟合到 100%，这正是过拟合的典型症状。'
        }
      ]
    },

    {
      id: 'k07',
      title: '过拟合、欠拟合与正则化',
      concept: '欠拟合是模型太简单、训练测试都差；过拟合是模型太复杂、训练集很好但测试集差；正则化通过惩罚模型复杂度来压制过拟合。',
      explain: '判断过拟合看两个分数的差距：训练 1.00、测试 0.78，差 22 个点，说明模型把训练集的噪声也记住了。欠拟合则是两个都低，模型连训练集都拟合不了，得换更强的方法或加特征。中间的甜蜜点是「训练略高于测试，但差距小」。正则化就是在损失里加一项惩罚大系数（L2 让权重整体变小、L1 让部分权重变 0），逼模型用更简单的假设。树模型里的 max_depth、min_samples_leaf 本质也是正则化——限制它能切多少刀。实战顺序：先看差距判断是哪种，别一上来就调参；过拟合加约束/加数据，欠拟合加特征/换模型。',
      scenario: '训练集 1.00、测试集 0.78，报告里写 0.99 就是自欺欺人。把 max_depth 从 None 调到 3，训练掉到 0.96、测试升到 0.93——这才是可用的模型。',

      code: `from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
X, y = make_classification(n_samples=200, n_features=20, n_informative=3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0)
m = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)
print("训练:", round(m.score(X_tr, y_tr), 3), "测试:", round(m.score(X_te, y_te), 3))`,
      codeWalk: [
        '第 1 行：导入造数据的工具。',
        '第 2 行：导入切分函数。',
        '第 3 行：导入决策树。',
        '第 4 行：造 200 个样本、20 个特征，但只有 3 个真正有信息量——其余是噪声。',
        '第 5 行：切出 30% 做测试集。',
        '第 6 行：不限制深度地训练，树会把噪声也学进去。',
        '第 7 行：训练 1.0、测试明显更低，这个差距就是过拟合的证据。'
      ],

      pitfalls: [
        '只看训练分数：训练集 100% 往往是坏消息，不是好消息。',
        '用测试集反复试超参数：你会把模型调到「刚好适合这个测试集」，还是过拟合。',
        '加了正则化却不调强度：正则太强会变成欠拟合，要同时看训练和测试两条曲线。'
      ],
      confusions: [
        '过拟合与数据泄漏：前者是模型太复杂，后者是评估方式有问题；两者都表现为「线下好、线上差」。',
        'L1 与 L2 正则：前者能把系数压到 0（特征选择），后者只是把系数压小。'
      ],
      checklist: [
        '能根据训练/测试分数判断过拟合还是欠拟合。',
        '能说出至少三种抑制过拟合的手段。',
        '知道正则化太强会转成欠拟合。'
      ],
      quiz: [
        {
          q: '训练准确率 0.99、测试 0.75，最可能的问题是？',
          options: ['欠拟合', '过拟合', '数据太少导致无法训练', '标签错了'],
          answer: 1,
          explain: '训练远高于测试是过拟合的典型特征——模型记住了训练集噪声。'
        },
        {
          q: '训练和测试都很低（0.6 左右），应该？',
          options: ['加正则化', '减正则化或换更强的模型、加特征', '减少训练数据', '删掉测试集'],
          answer: 1,
          explain: '两边都差是欠拟合，说明模型容量不够；加正则只会更差。'
        }
      ]
    },

    {
      id: 'k08',
      title: '评价指标与交叉验证',
      concept: '准确率会被类别不平衡骗；精确率看「报的正有多少是对的」，召回率看「真正的正类抓到多少」，F1 是两者的调和平均；交叉验证用多次切分降低评估的偶然性。',
      explain: '混淆矩阵四个格子定义了所有指标：TP（真的正、判成正）、FP（其实是负、被判正）、FN（其实是正、被判负）、TN（真的负、判成负）。精确率 = TP/(TP+FP)，回答「报警的有多少是真的」；召回率 = TP/(TP+FN)，回答「真的有多少被抓住」。这两个通常此消彼长，F1 取调和平均折中。什么时候看哪个？漏检代价高（癌症筛查、缺陷检测）看召回，误报代价高（垃圾邮件拦截）看精确。交叉验证则是把数据切成 K 份、轮流做验证集，得到 K 个分数看均值和波动，比单次划分更可靠——尤其是样本少的时候。',
      scenario: '缺陷检测模型准确率 0.97 看着很好，但召回只有 0.62：每 100 个缺陷漏掉 38 个。产线只看准确率会以为没问题，实际漏检率才是关键。',

      code: `from sklearn.metrics import confusion_matrix, precision_score, recall_score
y_true = [1, 0, 1, 1, 0, 1, 0, 0]
y_pred = [1, 0, 1, 0, 0, 1, 1, 0]
print(confusion_matrix(y_true, y_pred).ravel().tolist())
print(round(precision_score(y_true, y_pred), 3), round(recall_score(y_true, y_pred), 3))`,
      codeWalk: [
        '第 1 行：导入混淆矩阵、精确率、召回率。',
        '第 2 行：真实标签，8 条里有 4 条正类。',
        '第 3 行：模型预测，和第 2 行有 2 处不同（第 4 条漏检、第 7 条误报）。',
        '第 4 行：混淆矩阵展平后按 [TN, FP, FN, TP] 排列，得到 [3, 1, 1, 3]。',
        '第 5 行：精确率 3/4 = 0.75，召回率 3/4 = 0.75——既有漏检也有误报。'
      ],

      pitfalls: [
        '只看准确率：正类占 2% 时，全判负也能拿 98%，模型毫无用处。',
        '把精确率和召回率搞反：精确率的分母是「预测为正的」，召回率的分母是「真实为正的」。',
        '单次划分就下结论：样本少时换一个随机种子结果差 10 个点，交叉验证才能看清。'
      ],
      confusions: [
        '精确率与召回率：前者怕误报，后者怕漏检，优化哪个取决于业务代价。',
        '微平均与宏平均：多分类时前者按样本汇总，后者按类别平均，类别不平衡时差别很大。'
      ],
      checklist: [
        '能从混淆矩阵四个格子推出准确率、精确率、召回率。',
        '能按业务代价选择优先优化哪个指标。',
        '能说清交叉验证比单次划分可靠在哪。'
      ],
      quiz: [
        {
          q: '召回率的分母是？',
          options: ['所有样本数', '预测为正类的数量', '真实为正类的数量', '真实为负类的数量'],
          answer: 2,
          explain: '召回率 = TP / (TP + FN)，分母是「真正存在的正类」总数，衡量抓到了多少。'
        },
        {
          q: '样本只有 200 条时，评估模型最稳妥的做法是？',
          options: ['单次 8:2 划分', '5 折交叉验证看均值和波动', '用训练集分数', '全部数据训练并测试'],
          answer: 1,
          explain: '小样本下单次划分的随机性很大，交叉验证用多次切分给出更稳定的估计。'
        }
      ]
    }
  ],

  tasks: [
    {
      id: 't01',
      title: '划分数据并检查类别比例',
      level: 1,
      background: '拿到乳腺癌数据集，先别急着训练。第一步是切分并确认：训练集和测试集的正类比例是否接近？样本量够不够？切歪了后面所有指标都不可信。',
      goal: '用 stratify 分层切分 8:2，输出样本量、特征数和三处正类比例。',
      knowledge: ['k03', 'k01'],

      requirements: [
        '用 load_breast_cancer(return_X_y=True) 读数据，train_test_split 切 20% 做测试集',
        '必须加 stratify=y 和 random_state=42，保证分层且可复现',
        '输出总数与特征数、训练/测试样本数、三处正类比例（保留 4 位小数）'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `样本总数: 569 特征数: 30
训练集: 455 测试集: 114
整体正类比例: 0.6274
训练集正类比例: 0.6264
测试集正类比例: 0.6316`,

      accept: {
        stdout: `样本总数: 569 特征数: 30
训练集: 455 测试集: 114
整体正类比例: 0.6274
训练集正类比例: 0.6264
测试集正类比例: 0.6316`,
        mustCode: ['train_test_split', 'stratify', 'return_X_y'],
        forbidCode: [],
        minLines: 6,
        failTips: {
          mustCode: '三个关键点：return_X_y 直接拿数组、stratify 分层、train_test_split 切分。少了 stratify 比例就会偏。',
          stdout: '三处比例应该都在 0.63 附近且彼此接近；如果测试集比例明显偏离，说明没做分层。'
        }
      },

      hints: [
        '先拿到 X、y，再看 y.mean() 就是正类比例。',
        'train_test_split(X, y, test_size=0.2, random_state=42, stratify=y) 一行搞定分层切分。',
        '比例用 round(float(y.mean()), 4)，len() 拿样本数。'
      ],
      solution: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print("样本总数:", len(y), "特征数:", X.shape[1])
print("训练集:", len(y_train), "测试集:", len(y_test))
print("整体正类比例:", round(float(y.mean()), 4))
print("训练集正类比例:", round(float(y_train.mean()), 4))
print("测试集正类比例:", round(float(y_test.mean()), 4))`
    },

    {
      id: 't02',
      title: '线性回归：MSE 与 R²',
      level: 1,
      background: '用糖尿病数据集做一次线性回归，报告 MSE 和 R²。别只看「跑通了」，要能说出 R²=0.45 意味着什么。',
      goal: '训练线性回归并输出测试集上的 MSE 与 R²。',
      knowledge: ['k04'],

      requirements: [
        '用 load_diabetes 数据，8:2 切分，random_state=42',
        '用 LinearRegression 训练，用 mean_squared_error 和 r2_score 评估',
        'MSE 保留 2 位小数，R² 保留 4 位小数'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `MSE: 2900.19
R2: 0.4526`,

      accept: {
        stdout: `MSE: 2900.19
R2: 0.4526`,
        mustCode: ['LinearRegression', 'mean_squared_error', 'r2_score'],
        forbidCode: [],
        minLines: 7,
        failTips: {
          mustCode: '三个 API 对应三步：LinearRegression 建模、mean_squared_error 算误差、r2_score 算解释力。',
          stdout: 'R² 是 0.4526 而不是 0.9 以上——这个数据集本来就难，别怀疑自己；MSE 2900 的量纲是「目标值的平方」。'
        }
      },

      hints: [
        '先切分再 fit：fit 只用训练集，评估只用测试集。',
        '预测用 model.predict(X_test)，别用训练集的预测去算指标。',
        '两个指标都从 sklearn.metrics 导入，传 (y_true, y_pred)。'
      ],
      solution: `from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
X, y = load_diabetes(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
model = LinearRegression().fit(X_tr, y_tr)
pred = model.predict(X_te)
print("MSE:", round(mean_squared_error(y_te, pred), 2))
print("R2:", round(r2_score(y_te, pred), 4))`
    },

    {
      id: 't03',
      title: '混淆矩阵与四个格子',
      level: 2,
      background: '分类器的准确率 0.96 看起来不错，但报告里必须说清楚「错在哪」：是把健康判成患病（FP），还是把患病漏掉（FN）？只有混淆矩阵能回答。',
      goal: '训练逻辑回归，输出混淆矩阵、四个格子的含义和准确率。',
      knowledge: ['k08', 'k05'],

      requirements: [
        '用 load_breast_cancer，分层切分，random_state=42，LogisticRegression(max_iter=5000)',
        '混淆矩阵用 .tolist() 打印成列表形式，再单独打印 TN/FP/FN/TP 四个数',
        '准确率保留 4 位小数'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `混淆矩阵: [[39, 3], [1, 71]]
TN = 39 FP = 3
FN = 1 TP = 71
准确率: 0.9649`,

      accept: {
        stdout: `混淆矩阵: [[39, 3], [1, 71]]
TN = 39 FP = 3
FN = 1 TP = 71
准确率: 0.9649`,
        mustCode: ['LogisticRegression', 'confusion_matrix', 'accuracy_score'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '必须真的训练逻辑回归并用 confusion_matrix 算矩阵；自己手写四个数不算。',
          stdout: '矩阵第 0 行是「真实为 0」的样本：TN=39、FP=3；第 1 行是真实为 1：FN=1、TP=71。顺序记反了整段就错。'
        }
      },

      hints: [
        'confusion_matrix(y_true, y_pred) 返回 2×2 数组，行是真实、列是预测。',
        'cm[0][0] 是 TN、cm[0][1] 是 FP、cm[1][0] 是 FN、cm[1][1] 是 TP。',
        'print(cm.tolist()) 才能打出 [[39, 3], [1, 71]] 这种格式，直接 print(cm) 会带换行和缩进。'
      ],
      solution: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, accuracy_score
X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
model = LogisticRegression(max_iter=5000).fit(X_tr, y_tr)
pred = model.predict(X_te)
cm = confusion_matrix(y_te, pred)
print("混淆矩阵:", cm.tolist())
print("TN =", cm[0, 0], "FP =", cm[0, 1])
print("FN =", cm[1, 0], "TP =", cm[1, 1])
print("准确率:", round(accuracy_score(y_te, pred), 4))`
    },

    {
      id: 't04',
      title: '决策树 vs 随机森林',
      level: 2,
      background: '同一个数据集，单棵决策树和 100 棵树的森林各跑一遍。你要回答的不是「谁分高」，而是「多出来的那几棵树换来了什么」。',
      goal: '分别训练决策树与随机森林，比较测试准确率并判断森林是否更准。',
      knowledge: ['k06', 'k07'],

      requirements: [
        '两者都用 random_state=42，森林用 n_estimators=100',
        '用 .score() 在测试集上算准确率，保留 4 位小数',
        '最后打印「森林更准: True/False」的布尔比较结果'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `树 测试准确率: 0.9123
森林 测试准确率: 0.9561
森林更准: True`,

      accept: {
        stdout: `树 测试准确率: 0.9123
森林 测试准确率: 0.9561
森林更准: True`,
        mustCode: ['DecisionTreeClassifier', 'RandomForestClassifier', 'score'],
        forbidCode: [],
        minLines: 8,
        failTips: {
          mustCode: '两个模型都要真的训练（fit），并且用 .score() 在测试集上评估；只建对象不训练不算。',
          stdout: '单棵不加限制的树在训练集上是 1.0，但测试只有 0.9123——这个落差正是森林要解决的问题，报告里要写出来。'
        }
      },

      hints: [
        '两个模型分别 fit，别复用同一个变量名，否则前面那个被覆盖就没法比较。',
        'score(X, y) 直接返回准确率，比手动算 accuracy_score 省事。',
        '比较用 >= 得到一个 numpy 布尔值，print 出来是 True/False。'
      ],
      solution: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
tree = DecisionTreeClassifier(random_state=42).fit(X_tr, y_tr)
forest = RandomForestClassifier(n_estimators=100, random_state=42).fit(X_tr, y_tr)
print("树 测试准确率:", round(tree.score(X_te, y_te), 4))
print("森林 测试准确率:", round(forest.score(X_te, y_te), 4))
print("森林更准:", forest.score(X_te, y_te) >= tree.score(X_te, y_te))`
    },

    {
      id: 't05',
      title: '制造一次过拟合',
      level: 2,
      background: '不限制深度的决策树会把训练集拟合到 100%，这个「满分」恰恰是过拟合的证据。这题要求你亲手把两种深度的训练/测试分数并排打出来。',
      goal: '对比 max_depth=2 与不限深度时的训练、测试准确率。',
      knowledge: ['k07', 'k06'],

      requirements: [
        '同一个训练集、同一个随机种子，只改 max_depth（2 和 None）',
        '每组都打印训练集和测试集准确率，格式固定、保留 4 位小数',
        '观察并解释「训练 1.0000 但测试更低」意味着什么'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `depth=2: 训练=0.9582 测试=0.8947
depth=None: 训练=1.0000 测试=0.9123`,

      accept: {
        stdout: `depth=2: 训练=0.9582 测试=0.8947
depth=None: 训练=1.0000 测试=0.9123`,
        mustCode: ['max_depth', 'fit', 'score'],
        forbidCode: [],
        minLines: 7,
        failTips: {
          mustCode: '必须真的用 max_depth 控制深度并 fit；把数字写死不算。',
          stdout: 'depth=None 时训练一定是 1.0000（树能切到每个叶子一个样本），测试却只有 0.9123——这个 8.8 个点的落差就是过拟合。'
        }
      },

      hints: [
        '用 for depth in [2, None] 循环，避免复制粘贴两遍代码。',
        '同一个 X_tr 训练两次，注意别把 depth=2 的模型覆盖掉——循环里每次新建。',
        '用 f-string 的 :.4f 输出，None 会原样打印成 None。'
      ],
      solution: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
for depth in [2, None]:
    model = DecisionTreeClassifier(max_depth=depth, random_state=42).fit(X_tr, y_tr)
    print(f"depth={depth}: 训练={model.score(X_tr, y_tr):.4f} 测试={model.score(X_te, y_te):.4f}")`
    },

    {
      id: 't06',
      title: '交叉验证选超参数',
      level: 3,
      background: '只切一次数据，选出来的超参数可能只是「碰巧适合这个测试集」。交叉验证把数据切 5 份轮流验证，用平均分选参数，结论才站得住。',
      goal: '用 5 折交叉验证比较 max_depth=2 与 4，选出更好的那个并报告分数。',
      knowledge: ['k08', 'k07'],

      requirements: [
        '用 StratifiedKFold(n_splits=5, shuffle=True, random_state=42) 作为 cv',
        '对 depth=2 和 4 各跑一次 cross_val_score，打印均值（4 位小数）和标准差（2 位小数）',
        '选均值更大的深度，打印最终得分'
      ],
      input: '无输入，直接用 sklearn 自带数据集',
      expected: `depth=2 均值=0.9052 标准差=0.03
depth=4 均值=0.9227 标准差=0.03
选中的深度: 4
最终得分: 0.9227`,

      accept: {
        stdout: `depth=2 均值=0.9052 标准差=0.03
depth=4 均值=0.9227 标准差=0.03
选中的深度: 4
最终得分: 0.9227`,
        mustCode: ['cross_val_score', 'StratifiedKFold', 'mean'],
        forbidCode: [],
        minLines: 9,
        failTips: {
          mustCode: '必须用 cross_val_score 配 StratifiedKFold（而不是单次 train_test_split）才叫交叉验证。',
          stdout: '两次的标准差都是 0.03 左右，说明分数波动约 ±3 个点；depth=4 均值更高，所以选 4。'
        }
      },

      hints: [
        '先把 cv 对象建好，两次 cross_val_score 复用同一个，保证切分完全一致。',
        'cross_val_score 返回 5 个分数，用 s.mean() 和 s.std() 汇总。',
        '用字典存两组结果，再用 max(dict, key=lambda d: dict[d].mean()) 选最优。'
      ],
      solution: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.tree import DecisionTreeClassifier
X, y = load_breast_cancer(return_X_y=True)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = {}
for depth in [2, 4]:
    s = cross_val_score(DecisionTreeClassifier(max_depth=depth, random_state=42), X, y, cv=cv)
    scores[depth] = s
    print(f"depth={depth} 均值={s.mean():.4f} 标准差={s.std():.2f}")
best = max(scores, key=lambda d: scores[d].mean())
print("选中的深度:", best)
print("最终得分:", round(float(scores[best].mean()), 4))`
    }
  ]
};

// 本文件对应专题「Machine Learning」（stage 2 · data/topic-08.js）：8 个知识点、6 个任务。
