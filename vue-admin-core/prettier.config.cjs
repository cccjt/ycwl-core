module.exports = {
  $schema: 'https://json.schemastore.org/prettierrc',
  trailingComma: 'all', // 在对象或数组最后一个元素后面是否加逗号（在ES5中加尾逗号）
  printWidth: 140, // 每行代码长度（默认80）
  tabWidth: 2, // 每个tab相当于多少个空格（默认2）ab进行缩进（默认false）
  useTabs: false, // 是否使用tab
  semi: false, // 声明结尾使用分号(默认true)
  singleQuote: true, // 使用单引号（默认false）
  jsxSingleQuote: false, // 7.在jsx文件中的引号需要单独设置（jsxSingleQuote: <bool>）
  bracketSameLine: false, // 10.jsx标签多行属性写法时，尖括号是否另起一行(bracketSameLine: <bool>)
  quoteProps: 'as-needed', // 6.object对象中key值是否加引号
  bracketSpacing: true, // 对象字面量的大括号间使用空格（默认true）
  arrowParens: 'always', // always 总是有括号
  insertPragma: false,
  requirePragma: false,
  proseWrap: 'never', // 使用默认的折行标准
  htmlWhitespaceSensitivity: 'strict',
  endOfLine: 'lf',
}
