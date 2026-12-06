export const geneGroups=[
  ['轮廓与表情',['Geometry','Softness','Mutation','Diversity','Anthropomorphism','Expressiveness']],
  ['配色',['Hue','Chroma','Lightness','Contrast']],
  ['构图',['Density','Order','Expansion','Connection','Rhythm']],
  ['动作与落款',['Playfulness','Motion','Signature']]
];

export function describeGenes({g,nodes,p,q},version,layout) {
  const [lead,...support]=nodes;
  const modern=version===2;
  const hasFaceSpace=lead.prototype<20 && (!modern || lead.prototype!==13);
  const hasEyes=hasFaceSpace && g.Anthropomorphism>=(modern?.44:.30);
  const fullEyes=hasEyes && g.Anthropomorphism>=(modern?.52:.46);
  const monochrome=p.family===7;
  const otherFamilies=support.some(node=>node.style!=='mark' && Math.floor(node.prototype/5)!==Math.floor(lead.prototype/5));
  const stretch=g.Mutation-.5;
  const spacing=g.Order>.58?'收得比较齐':g.Order<.42?'散得开一些':'留了一点错位';
  const intensity=g.Chroma>.58?'更鲜亮':g.Chroma<.42?'稍微收一点颜色':'保留适中的色彩浓度';
  const drift=g.Motion>.58?'漂浮得更明显':g.Motion<.42?'只轻轻浮动':'有一点上下起伏';
  const signatureCorner=`${q.x<0?'左':'右'}${q.y<0?'上':'下'}方`;

  return {
    Geometry:`它参与挑选主轮廓，给方块、尖角和缺口不同的出场机会。${modern&&g.Geometry>.58?'这次还在主形外沿加了一圈同色描边。':'最后选中的形状保留了自己的基本轮廓。'}`,
    Softness:g.Softness>.56?'它给圆弧和软团多留了一点机会，轮廓可以圆一些，转角也可以更柔和。':'它参与决定圆弧和软团有多常出现，也让画面里的直边和转角有机会保留。',
    Mutation:`它调整原型的长宽。${stretch>.025?'这里把轮廓略拉宽了一点。':stretch<-.025?'这里把轮廓略收窄了一点。':'这里接近原型的长宽。'}`,
    Diversity:`它控制辅助图形有多常跳出主体的形状家族。${otherFamilies?'这件作品里，主形旁边已经混进了别种轮廓。':'这件作品里的成形轮廓主要沿用了同一个家族。'}`,
    Anthropomorphism:fullEyes?'它让这块几何形状长出了眼睛，开始像个小角色。':hasEyes?'它在主形上留下两个点，刚好让人看出一双眼睛。':'这次主形保留了抽象轮廓，角色感留给画面里的小 Q 落款。',
    Expressiveness:fullEyes?'它调节其中一只眼睛的宽度，眼睛的比例会给同一个轮廓带来不同神情。':'它本来负责调整大眼睛的宽度。这张图的主形没有画出完整眼睛，轮廓比五官更抢眼。',
    Hue:monochrome?'这张用的是单色配色，形状主要靠灰度区分，色相偏移在这里看不出来。':'它让选中的一组颜色一起偏一点色，相邻色块原有的搭配关系还在。',
    Chroma:monochrome?'这次选中的单色配色会把彩度收掉，画面主要用深浅区分色块。':`它调节色块离灰色有多远。这张图的配色会${intensity}。`,
    Lightness:p.family>=6?'它参与挑选深底或浅底的配色。这件作品的明暗由选中的配色定调，色块的层次还要看色阶。':'它参与挑选配色，也稍稍调整色块的明暗，让大块颜色看起来轻一些或更扎实。',
    Contrast:p.family>=6?'这张图用选定配色的色阶来拉开深浅，同时把和背景贴得太近的色块调开。这个基因主要参与配色的挑选。':'它调节相邻色块之间的明暗差。和背景太接近的颜色还会再让开一点，轮廓才看得清。',
    Density:`它决定画面放多少辅助图形。这张图在主体周围安排了 ${support.length} 件，小 Q 另外落款。`,
    Order:`它给排列留出不同程度的偏移。这里的角度和位置${spacing}，最后的位置再由构图决定。`,
    Expansion:'它会拉大或收小主形，让主体在画布上占据不同的比例，也参与挑选向外舒展的布局。',
    Connection:modern?'它会改变靠近主体的配角有多大，也参与决定元素是否围成一组。看最大的配角和主体之间的呼应就能找到它。':'它会调节配角的体积和间距，让小形状靠拢一些，或者彼此多留一点空隙。',
    Rhythm:`它让环绕和重复的排法有不同的出场机会。画面最后选中了「${layout}」，可以沿着主形和配角的落点看它的节奏。`,
    Playfulness:modern?'它调节图上的小星点，决定这个点缀只轻轻露面，还是在旁边跳出来一下。':'它给主形的转角留出不同幅度，让同一种形状可以立得稳些，也可以稍微歪着站。',
    Motion:!modern&&g.Motion<=.08?'这个数值足够低，旧版动效会让形状保持静止。':`它控制动起来时的幅度和速度。开启动效后，这个形状会${drift}。`,
    Signature:`${signatureCorner}的小 Q 是这件作品的落款。这个基因调节它画多大，也参与决定落款保留多少细节。`
  };
}
