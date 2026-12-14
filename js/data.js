/* ============================================================
   C·Lab 数据层
   LESSONS  : 9 个知识模块（含讲解、代码示例、易错点）
   QUESTIONS: 36 道精选题（章节归属 + 选项 + 答案解析）
   ============================================================ */

const LESSONS = [
  /* ------------------------------------------------------------------ 01 */
  {
    id: 'ch01',
    num: '01',
    title: '变量与数据类型',
    sub: '内存 · 类型 · 输入输出',
    desc: '理解变量本质是"有名字的内存"，掌握整型、浮点、字符类型的取值范围与格式化输入输出。',
    tags: ['基础', '必学'],
    sections: [
      {
        h: '变量到底是什么',
        p: [
          '变量是内存中一块被命名的存储空间。定义变量时，编译器根据类型在内存里划出固定大小的空间，并把名字与这块空间绑定。',
          'C 语言是强类型语言：类型决定了"占多少字节"、"怎么解释这些字节"以及"能做什么运算"。'
        ],
        ul: [
          '声明：<code class="inline">int age;</code> —— 告诉编译器有一个名为 age 的整型变量',
          '初始化：<code class="inline">int age = 18;</code> —— 定义的同时赋初值，推荐总在定义时初始化',
          '赋值：<code class="inline">age = 19;</code> —— 把新值写入这块内存'
        ]
      },
      {
        h: '基本数据类型与取值范围',
        p: [
          '32/64 位环境下最常见的对应关系如下（具体以 <code class="inline">sizeof</code> 为准，标准只保证最小范围）：'
        ],
        code: {
          file: 'types.c',
          src:
`#include <stdio.h>

int main(void) {
    printf("char      : %zu 字节\\n", sizeof(char));
    printf("short     : %zu 字节\\n", sizeof(short));
    printf("int       : %zu 字节\\n", sizeof(int));
    printf("long      : %zu 字节\\n", sizeof(long));
    printf("long long : %zu 字节\\n", sizeof(long long));
    printf("float     : %zu 字节\\n", sizeof(float));
    printf("double    : %zu 字节\\n", sizeof(double));
    return 0;
}`
        }
      },
      {
        h: '格式化输入输出',
        p: [
          'scanf 与 printf 通过格式说明符解释数据，用错说明符是初学者最常见的 bug：'
        ],
        code: {
          file: 'io.c',
          src:
`#include <stdio.h>

int main(void) {
    int   n;
    float f;
    char  c;

    printf("请输入一个整数、一个小数、一个字符：");
    scanf("%d %f %c", &n, &f, &c);      /* 注意 & 取地址 */

    printf("n = %d\\n", n);
    printf("f = %.2f\\n", f);            /* 保留两位小数 */
    printf("c = %c\\n", c);
    printf("c 的 ASCII = %d\\n", c);
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>scanf 忘记加 &</b>：<code class="inline">scanf("%d", n)</code> 会把 n 的值当地址，直接崩溃。',
      '<b>int 溢出</b>：<code class="inline">int</code> 通常 4 字节，超过 ±21 亿就会回绕，累加求和时尤其要注意。',
      '<b>浮点数比较</b>：不要写 <code class="inline">if (a == 0.1)</code>，应判断差值是否小于一个极小值。'
    ],
    summary: '变量 = 类型 + 名字 + 内存空间；类型决定大小与解释方式；scanf 必须传地址。'
  },

  /* ------------------------------------------------------------------ 02 */
  {
    id: 'ch02',
    num: '02',
    title: '运算符与表达式',
    sub: '算术 · 关系 · 逻辑 · 位运算',
    desc: '掌握 C 的运算符体系、优先级与结合性，理解整数除法、取模、短路求值与类型转换。',
    tags: ['基础', '必学'],
    sections: [
      {
        h: '算术运算符与整数除法',
        p: [
          '两个整数相除结果仍是整数，小数部分被截断；取模 <code class="inline">%</code> 只能用于整数。'
        ],
        code: {
          file: 'arith.c',
          src:
`#include <stdio.h>

int main(void) {
    int a = 7, b = 2;
    printf("%d / %d = %d\\n", a, b, a / b);        /* 3       */
    printf("%d %% %d = %d\\n", a, b, a % b);        /* 1       */
    printf("%.2f\\n", (double)a / b);               /* 3.50    */

    int c = 5;
    c += 3;      /* c = 8  */
    c *= 2;      /* c = 16 */
    c++;         /* c = 17 */
    printf("c = %d\\n", c);
    return 0;
}`
        }
      },
      {
        h: '关系、逻辑与短路求值',
        p: [
          '逻辑与 <code class="inline">&&</code> 和逻辑或 <code class="inline">||</code> 具有<b>短路特性</b>：左边已经能决定结果时，右边不会执行。',
          '这既是优化，也是陷阱——把有副作用的表达式放在右边可能"没被执行"。'
        ],
        code: {
          file: 'logic.c',
          src:
`#include <stdio.h>

int main(void) {
    int i = 0;
    int a = 10;

    /* i == 0 为真，&& 右边不执行，i 仍是 0 */
    if (i != 0 && a / i > 1) {
        printf("不会执行\\n");
    }

    /* 短路避免除零：先判断 i 非零 */
    if (i != 0 && a / i > 1) {
        printf("安全\\n");
    } else {
        printf("i 为 0，已跳过除法\\n");
    }
    return 0;
}`
        }
      },
      {
        h: '位运算',
        p: [
          '位运算直接操作二进制位，是 C 语言贴近硬件的体现：<code class="inline">&amp;</code> 与、<code class="inline">|</code> 或、<code class="inline">^</code> 异或、<code class="inline">~</code> 取反、<code class="inline">&lt;&lt;</code> 左移、<code class="inline">&gt;&gt;</code> 右移。'
        ],
        code: {
          file: 'bit.c',
          src:
`#include <stdio.h>

int main(void) {
    unsigned int flags = 0;

    flags |= (1u << 2);              /* 置位：第 2 位置 1  -> 0b0100 */
    printf("flags = %u\\n", flags);   /* 4 */

    if (flags & (1u << 2)) {
        printf("第 2 位已置位\\n");
    }

    flags &= ~(1u << 2);             /* 清位 */
    printf("after clear = %u\\n", flags);
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>混淆 = 与 ==</b>：<code class="inline">if (a = 0)</code> 是赋值且结果为假，编译器通常只给警告。',
      '<b>优先级陷阱</b>：<code class="inline">a &amp; b == 0</code> 实际是 <code class="inline">a &amp; (b == 0)</code>，应写括号。',
      '<b>自增的求值顺序</b>：<code class="inline">i = i++;</code> 属于未定义行为，不要依赖编译器实现。'
    ],
    summary: '算术注意整数截断，逻辑记住短路，位运算用于标志位；不确定优先级就加括号。'
  },

  /* ------------------------------------------------------------------ 03 */
  {
    id: 'ch03',
    num: '03',
    title: '分支结构',
    sub: 'if · else if · switch',
    desc: '用条件控制程序走向：多分支判断、switch 穿透、条件运算符，以及分支嵌套的写法规范。',
    tags: ['流程控制', '必学'],
    sections: [
      {
        h: 'if / else if / else',
        p: [
          '条件为真（非 0）执行 if 分支；C 语言中没有布尔类型时，任何非 0 值都视为真。',
          '多分支判断应把<b>命中概率高</b>或<b>范围更具体</b>的条件放在前面。'
        ],
        code: {
          file: 'grade.c',
          src:
`#include <stdio.h>

int main(void) {
    int score;
    printf("请输入成绩：");
    scanf("%d", &score);

    if (score < 0 || score > 100) {
        printf("成绩不合法\\n");
    } else if (score >= 90) {
        printf("优秀\\n");
    } else if (score >= 80) {
        printf("良好\\n");
    } else if (score >= 60) {
        printf("及格\\n");
    } else {
        printf("不及格\\n");
    }
    return 0;
}`
        }
      },
      {
        h: 'switch 与 break',
        p: [
          '<code class="inline">switch</code> 只能对<b>整型或字符型</b>表达式做等值判断，比一串 else if 更清晰。',
          '忘记 <code class="inline">break</code> 会发生"穿透"（继续执行下一个 case），有时是刻意为之。'
        ],
        code: {
          file: 'menu.c',
          src:
`#include <stdio.h>

int main(void) {
    char op;
    printf("选择操作 (+ - * /)：");
    scanf(" %c", &op);

    switch (op) {
        case '+':
            printf("执行加法\\n");
            break;
        case '-':
            printf("执行减法\\n");
            break;
        case '*':
        case 'x':                       /* 多个 case 共用同一分支 */
            printf("执行乘法\\n");
            break;
        default:
            printf("未知操作\\n");
    }
    return 0;
}`
        }
      },
      {
        h: '条件运算符',
        p: [
          '<code class="inline">条件 ? 值1 : 值2</code> 是三目运算符，适合简单的二选一，能让代码更紧凑。'
        ],
        code: {
          file: 'ternary.c',
          src:
`#include <stdio.h>

int main(void) {
    int a = 3, b = 8;
    int max = (a > b) ? a : b;
    printf("max = %d\\n", max);

    printf("%s\\n", (a % 2 == 0) ? "偶数" : "奇数");
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>if 后多写分号</b>：<code class="inline">if (x &gt; 0);</code> 会让 if 空转，后面的语句无条件执行。',
      '<b>浮点数做 switch</b>：switch 不接受 float/double，编译期即报错。',
      '<b>悬空 else</b>：else 只与最近的未配对 if 结合，嵌套时要加花括号。'
    ],
    summary: 'if 处理范围判断，switch 处理等值枚举；case 记得 break，条件复杂就加括号。'
  },

  /* ------------------------------------------------------------------ 04 */
  {
    id: 'ch04',
    num: '04',
    title: '循环结构',
    sub: 'for · while · do-while',
    desc: '用循环解决重复计算：三种循环的选择、break 与 continue、循环嵌套与常见算法套路。',
    tags: ['流程控制', '必学'],
    sections: [
      {
        h: '三种循环的选择',
        p: [
          '<b>for</b>：循环次数已知，把初始化、条件、迭代写在一行，最不容易漏。',
          '<b>while</b>：次数未知，靠条件维持，适合"读到文件结束"这类场景。',
          '<b>do-while</b>：至少执行一次，适合菜单、输入校验。'
        ],
        code: {
          file: 'loop.c',
          src:
`#include <stdio.h>

int main(void) {
    /* for：1 到 100 累加 */
    int sum = 0;
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    printf("1+...+100 = %d\\n", sum);

    /* while：求最大公约数（辗转相除） */
    int a = 48, b = 18;
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    printf("gcd = %d\\n", a);

    /* do-while：输入校验 */
    int n;
    do {
        printf("请输入 1~10 的整数：");
        scanf("%d", &n);
    } while (n < 1 || n > 10);
    return 0;
}`
        }
      },
      {
        h: 'break 与 continue',
        p: [
          '<code class="inline">break</code> 立即跳出<b>当前</b>循环；<code class="inline">continue</code> 跳过本次剩余语句，直接进入下一次迭代。',
          '在嵌套循环中，break 只跳出一层——需要跳出多层时应使用标志变量或 goto。'
        ],
        code: {
          file: 'break_continue.c',
          src:
`#include <stdio.h>

int main(void) {
    /* 只输出 1~10 中的奇数 */
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) {
            continue;          /* 偶数跳过 */
        }
        printf("%d ", i);
    }
    printf("\\n");

    /* 找到第一个能被 7 整除的数就停 */
    for (int i = 1; i <= 100; i++) {
        if (i % 7 == 0) {
            printf("found: %d\\n", i);
            break;
        }
    }
    return 0;
}`
        }
      },
      {
        h: '循环嵌套：打印图形',
        p: [
          '外层控制行，内层控制列，是嵌套循环最经典的模型。'
        ],
        code: {
          file: 'pattern.c',
          src:
`#include <stdio.h>

int main(void) {
    int n = 5;
    for (int i = 1; i <= n; i++) {          /* 行 */
        for (int j = 1; j <= n - i; j++) {  /* 空格 */
            printf(" ");
        }
        for (int j = 1; j <= 2 * i - 1; j++) { /* 星号 */
            printf("*");
        }
        printf("\\n");
    }
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>死循环</b>：忘记 i++ 或条件永远为真；写 while 时先想清楚"什么时候退出"。',
      '<b>差一错误</b>：<code class="inline">i &lt;= n</code> 与 <code class="inline">i &lt; n</code> 结果不同，边界要逐个验证。',
      '<b>在 for 内定义变量</b>：C99 起支持，但老编译器要求变量声明在块首。'
    ],
    summary: '次数确定用 for，条件驱动用 while，至少一次用 do-while；注意边界与退出条件。'
  },

  /* ------------------------------------------------------------------ 05 */
  {
    id: 'ch05',
    num: '05',
    title: '函数与递归',
    sub: '模块化 · 参数传递 · 递归',
    desc: '把程序拆成可复用的函数：声明与定义、值传递与地址传递、作用域，以及递归的思维与代价。',
    tags: ['进阶', '核心'],
    sections: [
      {
        h: '函数的声明、定义与调用',
        p: [
          '函数是 C 程序的基本模块。调用前必须让编译器看到<b>声明</b>（原型），定义可以放在后面或其他文件。',
          '返回值类型为 void 表示不返回结果；无参数应写 <code class="inline">(void)</code> 而不是空括号。'
        ],
        code: {
          file: 'func.c',
          src:
`#include <stdio.h>

/* 函数声明（原型） */
int add(int a, int b);
int max_of(int a, int b);
void print_line(int n);

int main(void) {
    printf("add = %d\\n", add(3, 5));
    printf("max = %d\\n", max_of(3, 5));
    print_line(20);
    return 0;
}

/* 函数定义 */
int add(int a, int b) {
    return a + b;
}

int max_of(int a, int b) {
    return (a > b) ? a : b;
}

void print_line(int n) {
    for (int i = 0; i < n; i++) {
        putchar('-');
    }
    putchar('\\n');
}`
        }
      },
      {
        h: '值传递：形参是实参的副本',
        p: [
          'C 语言只有值传递。函数内修改形参，不会影响调用者的变量；想修改外部变量必须传<b>地址</b>（指针）。'
        ],
        code: {
          file: 'swap.c',
          src:
`#include <stdio.h>

/* 错误示范：只交换了副本 */
void swap_wrong(int a, int b) {
    int t = a; a = b; b = t;
}

/* 正确做法：传地址 */
void swap(int *a, int *b) {
    int t = *a; *a = *b; *b = t;
}

int main(void) {
    int x = 1, y = 2;
    swap_wrong(x, y);
    printf("wrong: x=%d y=%d\\n", x, y);   /* 1 2 */

    swap(&x, &y);
    printf("right: x=%d y=%d\\n", x, y);   /* 2 1 */
    return 0;
}`
        }
      },
      {
        h: '递归：自己调用自己',
        p: [
          '递归必须包含<b>终止条件</b>与<b>向终止条件收敛</b>的递推，否则栈会溢出。',
          '递归代码简洁，但每层调用都占栈帧；能用循环且逻辑简单时，优先循环。'
        ],
        code: {
          file: 'recursion.c',
          src:
`#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) {           /* 终止条件 */
        return 1;
    }
    return n * factorial(n - 1);
}

int fib(int n) {
    if (n <= 1) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("5! = %lld\\n", factorial(5));
    for (int i = 0; i < 10; i++) {
        printf("%d ", fib(i));
    }
    printf("\\n");
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>递归缺少终止条件</b>：直接栈溢出（Stack Overflow）。',
      '<b>忘记函数声明</b>：C99 起隐式声明被禁止，会报 "implicit declaration"。',
      '<b>把数组当参数</b>：数组名传参实际传的是首地址，函数内 sizeof 得到的是指针大小。'
    ],
    summary: '函数让代码可复用；C 只有值传递，改变外部变量要传指针；递归务必想清终止条件。'
  },

  /* ------------------------------------------------------------------ 06 */
  {
    id: 'ch06',
    num: '06',
    title: '数组与字符串',
    sub: '连续内存 · 排序查找 · 字符数组',
    desc: '数组是相同类型元素的连续存储；字符串本质是以 \\0 结尾的字符数组。掌握遍历、排序、查找与常用库函数。',
    tags: ['核心', '必学'],
    sections: [
      {
        h: '一维数组',
        p: [
          '数组下标从 0 开始，长度必须是编译期常量（C99 起支持变长数组）。',
          '数组名在大多数表达式中会退化为指向首元素的指针，因此不能用 <code class="inline">=</code> 直接整体赋值或比较。'
        ],
        code: {
          file: 'array.c',
          src:
`#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int n = sizeof(a) / sizeof(a[0]);     /* 元素个数 */

    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += a[i];
    }
    printf("sum = %d, avg = %.2f\\n", sum, (double)sum / n);

    int max = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > max) {
            max = a[i];
        }
    }
    printf("max = %d\\n", max);
    return 0;
}`
        }
      },
      {
        h: '排序与查找',
        p: [
          '冒泡排序：相邻比较、逆序交换，每轮把最大值"冒"到末尾，时间复杂度 O(n²)。',
          '二分查找：要求数组<b>有序</b>，每次砍掉一半区间，时间复杂度 O(log n)。'
        ],
        code: {
          file: 'sort_search.c',
          src:
`#include <stdio.h>

void bubble_sort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
}

int binary_search(int a[], int n, int key) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == key) {
            return mid;
        } else if (a[mid] < key) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return -1;
}

int main(void) {
    int a[] = {5, 2, 8, 1, 9, 3};
    int n = sizeof(a) / sizeof(a[0]);

    bubble_sort(a, n);
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\\n");

    printf("index of 8 = %d\\n", binary_search(a, n, 8));
    return 0;
}`
        }
      },
      {
        h: '字符串与字符数组',
        p: [
          'C 没有字符串类型，用字符数组 + 结尾的 <code class="inline">\'\\0\'</code> 表示。',
          '<code class="inline">sizeof</code> 得到数组容量，<code class="inline">strlen</code> 得到实际长度（不含 \\0）。'
        ],
        code: {
          file: 'string.c',
          src:
`#include <stdio.h>
#include <string.h>

int main(void) {
    char s1[32] = "Hello";
    char s2[] = ", C!";
    char buf[64];

    printf("strlen(s1) = %zu\\n", strlen(s1));   /* 5 */
    printf("sizeof(s1) = %zu\\n", sizeof(s1));   /* 32 */

    strcpy(buf, s1);
    strcat(buf, s2);
    printf("buf = %s (len %zu)\\n", buf, strlen(buf));

    if (strcmp(s1, "Hello") == 0) {
        printf("相等\\n");
    }

    for (int i = 0; buf[i] != '\\0'; i++) {
        if (buf[i] >= 'a' && buf[i] <= 'z') {
            buf[i] -= 32;              /* 小写转大写 */
        }
    }
    printf("upper = %s\\n", buf);
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>下标越界</b>：<code class="inline">int a[5]</code> 的合法下标是 0~4，越界不报错但会破坏其他内存。',
      '<b>字符串没有 \\0</b>：手动填字符后忘记补 <code class="inline">\'\\0\'</code>，printf 会一直读到乱码。',
      '<b>用 == 比较字符串</b>：比较的是地址，必须用 <code class="inline">strcmp</code>。'
    ],
    summary: '数组下标从 0 开始且不检查越界；字符串以 \\0 结尾；排序 O(n²)、二分 O(log n)。'
  },

  /* ------------------------------------------------------------------ 07 */
  {
    id: 'ch07',
    num: '07',
    title: '指针',
    sub: '地址 · 解引用 · 动态内存',
    desc: '指针是 C 的灵魂：保存地址、通过地址访问数据。理解指针与数组的关系、指针作参数、malloc/free 与常见内存错误。',
    tags: ['核心', '难点'],
    sections: [
      {
        h: '地址与解引用',
        p: [
          '<code class="inline">&amp;x</code> 取变量地址，<code class="inline">*p</code> 通过地址访问该内存。',
          '指针的类型决定了"解引用时读几个字节"以及"指针加 1 移动多少字节"。'
        ],
        code: {
          file: 'pointer.c',
          src:
`#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;

    printf("x   = %d\\n", x);
    printf("&x  = %p\\n", (void *)&x);
    printf("p   = %p\\n", (void *)p);
    printf("*p  = %d\\n", *p);

    *p = 100;                 /* 通过指针修改 x */
    printf("x   = %d\\n", x);

    int a[5] = {10, 20, 30, 40, 50};
    int *q = a;               /* 数组名退化为首地址 */
    printf("q[2] = %d\\n", q[2]);
    printf("*(a+3) = %d\\n", *(a + 3));
    printf("q+1 地址偏移 %zu 字节\\n", sizeof(int));
    return 0;
}`
        }
      },
      {
        h: '指针作为函数参数',
        p: [
          '传指针让函数能修改调用者的数据，也是"返回多个值"的常用手段。',
          'const 修饰表示函数承诺不修改指向的内容，是良好的接口约定。'
        ],
        code: {
          file: 'ptr_param.c',
          src:
`#include <stdio.h>

/* 通过指针返回最大值与最小值 */
void min_max(const int a[], int n, int *pmin, int *pmax) {
    *pmin = *pmax = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < *pmin) *pmin = a[i];
        if (a[i] > *pmax) *pmax = a[i];
    }
}

int main(void) {
    int a[] = {7, 2, 9, 4, 6};
    int n = sizeof(a) / sizeof(a[0]);
    int lo, hi;

    min_max(a, n, &lo, &hi);
    printf("min = %d, max = %d\\n", lo, hi);
    return 0;
}`
        }
      },
      {
        h: '动态内存分配',
        p: [
          '程序运行时才确定大小，就要用 <code class="inline">malloc</code> 在堆上申请；用完必须 <code class="inline">free</code>，否则内存泄漏。',
          'free 之后指针变成悬空指针，应立即置为 NULL。'
        ],
        code: {
          file: 'malloc.c',
          src:
`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    printf("请输入元素个数：");
    if (scanf("%d", &n) != 1 || n <= 0) {
        printf("输入非法\\n");
        return 1;
    }

    int *a = (int *)malloc(n * sizeof(int));
    if (a == NULL) {                 /* 必须检查是否申请成功 */
        printf("内存不足\\n");
        return 1;
    }

    for (int i = 0; i < n; i++) {
        a[i] = i * i;
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
    }
    printf("\\n");

    free(a);                         /* 释放 */
    a = NULL;                        /* 防悬空 */
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>野指针</b>：未初始化的指针直接解引用，行为不可预测。',
      '<b>内存泄漏</b>：malloc 后忘记 free，程序越跑越占内存。',
      '<b>越界写入</b>：<code class="inline">a[n] = 1</code> 会破坏堆管理结构，可能导致 free 崩溃。'
    ],
    summary: '指针存地址，* 取值，& 取址；数组名即首地址；堆内存 malloc 与 free 必须成对。'
  },

  /* ------------------------------------------------------------------ 08 */
  {
    id: 'ch08',
    num: '08',
    title: '结构体与共用体',
    sub: '自定义类型 · 嵌套 · 内存对齐',
    desc: '把不同类型的相关数据打包成一个整体：结构体定义、初始化、数组与指针访问，以及共用体与内存对齐的概念。',
    tags: ['进阶', '核心'],
    sections: [
      {
        h: '结构体的定义与使用',
        p: [
          '结构体把多个不同类型的成员组合成一种新类型，是描述"实体"的基本手段。',
          '常配合 <code class="inline">typedef</code> 简化类型名；访问成员用 <code class="inline">.</code>，通过指针访问用 <code class="inline">-&gt;</code>。'
        ],
        code: {
          file: 'struct.c',
          src:
`#include <stdio.h>
#include <string.h>

typedef struct {
    char name[32];
    int  age;
    double score;
} Student;

void print_student(const Student *s) {
    printf("%-8s %3d  %.1f\\n", s->name, s->age, s->score);
}

int main(void) {
    Student s1 = {"张三", 19, 92.5};
    Student s2;

    strcpy(s2.name, "李四");
    s2.age = 20;
    s2.score = 88.0;

    print_student(&s1);
    print_student(&s2);

    Student list[2] = {s1, s2};
    double total = 0;
    for (int i = 0; i < 2; i++) {
        total += list[i].score;
    }
    printf("平均分 = %.2f\\n", total / 2);
    return 0;
}`
        }
      },
      {
        h: '内存对齐',
        p: [
          '编译器会按成员中最大对齐要求补齐字节，因此结构体大小往往大于成员大小之和。',
          '把占用大的成员放前面，通常能减少填充、节省内存。'
        ],
        code: {
          file: 'align.c',
          src:
`#include <stdio.h>

struct A {      /* 1 + 3(填充) + 4 = 8 */
    char  c;
    int   i;
};

struct B {      /* 4 + 1 + 3(填充) = 8 */
    int   i;
    char  c;
};

struct C {      /* 1 + 1 + 2(填充) + 4 = 8 */
    char  a;
    char  b;
    int   i;
};

int main(void) {
    printf("sizeof(struct A) = %zu\\n", sizeof(struct A));
    printf("sizeof(struct B) = %zu\\n", sizeof(struct B));
    printf("sizeof(struct C) = %zu\\n", sizeof(struct C));
    return 0;
}`
        }
      },
      {
        h: '共用体',
        p: [
          '共用体的所有成员共享同一块内存，大小等于最大成员。任一时刻只有一个成员有效。',
          '常用于节省空间或查看同一数据的多种解释（如按字节查看 float）。'
        ],
        code: {
          file: 'union.c',
          src:
`#include <stdio.h>

union Number {
    int   i;
    float f;
    unsigned char bytes[4];
};

int main(void) {
    union Number n;
    n.f = 1.0f;

    printf("sizeof(union Number) = %zu\\n", sizeof(n));
    printf("按字节查看 1.0f: ");
    for (int i = 0; i < 4; i++) {
        printf("%02X ", n.bytes[i]);
    }
    printf("\\n");
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>结构体直接比较</b>：不能用 == 比较两个结构体，需要逐成员比较或用 memcmp。',
      '<b>忘记 typedef 名</b>：C 中定义结构体后要用 <code class="inline">struct X</code> 作类型名，除非 typedef。',
      '<b>对齐导致的"多余"字节</b>：用 sizeof 计算数组元素个数是安全的做法。'
    ],
    summary: '结构体打包异构数据，typedef 简化名字，指针访问用 ->；共用体共享内存，注意对齐。'
  },

  /* ------------------------------------------------------------------ 09 */
  {
    id: 'ch09',
    num: '09',
    title: '文件操作',
    sub: 'FILE · 读写 · 错误处理',
    desc: '让数据持久化：打开/关闭文件、文本与二进制读写、按行读取，以及必须检查的返回值。',
    tags: ['进阶', '实用'],
    sections: [
      {
        h: '打开与关闭',
        p: [
          '文件操作通过 <code class="inline">FILE *</code> 句柄进行。<code class="inline">fopen</code> 失败返回 NULL，必须判断。',
          '常用模式：<code class="inline">"r"</code> 读、<code class="inline">"w"</code> 覆盖写、<code class="inline">"a"</code> 追加、<code class="inline">"rb"/"wb"</code> 二进制。'
        ],
        code: {
          file: 'file_basic.c',
          src:
`#include <stdio.h>

int main(void) {
    FILE *fp = fopen("data.txt", "w");
    if (fp == NULL) {                 /* 一定要判断 */
        perror("fopen");
        return 1;
    }

    fprintf(fp, "%d %s %.2f\\n", 1, "apple", 3.5);
    fclose(fp);                        /* 必须关闭，否则缓冲区可能丢失 */

    fp = fopen("data.txt", "r");
    if (fp == NULL) {
        perror("fopen");
        return 1;
    }

    int id;
    char name[32];
    double price;
    while (fscanf(fp, "%d %31s %lf", &id, name, &price) == 3) {
        printf("%d | %s | %.2f\\n", id, name, price);
    }
    fclose(fp);
    return 0;
}`
        }
      },
      {
        h: '按行读取文本',
        p: [
          '<code class="inline">fgets</code> 每次读取一行（含换行），需要指定缓冲区大小，是读取文本最安全的方式。',
          '<code class="inline">fgets</code> 读到文件末尾返回 NULL，可作为循环条件。'
        ],
        code: {
          file: 'read_lines.c',
          src:
`#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *fp = fopen("data.txt", "r");
    if (fp == NULL) {
        perror("fopen");
        return 1;
    }

    char line[256];
    int lineno = 0;
    while (fgets(line, sizeof(line), fp) != NULL) {
        lineno++;
        size_t len = strlen(line);
        if (len > 0 && line[len - 1] == '\\n') {
            line[len - 1] = '\\0';        /* 去掉换行 */
        }
        printf("%2d: %s\\n", lineno, line);
    }

    fclose(fp);
    return 0;
}`
        }
      },
      {
        h: '二进制读写',
        p: [
          '<code class="inline">fwrite</code> / <code class="inline">fread</code> 按字节块读写，适合结构体数组等场景。',
          '二进制文件不可直接跨平台/跨编译器复用（对齐、字节序不同）。'
        ],
        code: {
          file: 'binary.c',
          src:
`#include <stdio.h>

typedef struct {
    int   id;
    char  name[16];
    float score;
} Record;

int main(void) {
    Record in[2] = {{1, "Tom", 90.5f}, {2, "Amy", 88.0f}};
    Record out[2];

    FILE *fp = fopen("rec.dat", "wb");
    if (fp == NULL) { perror("fopen"); return 1; }
    size_t n = fwrite(in, sizeof(Record), 2, fp);
    fclose(fp);
    printf("写入 %zu 条\\n", n);

    fp = fopen("rec.dat", "rb");
    if (fp == NULL) { perror("fopen"); return 1; }
    n = fread(out, sizeof(Record), 2, fp);
    fclose(fp);

    for (size_t i = 0; i < n; i++) {
        printf("%d %s %.1f\\n", out[i].id, out[i].name, out[i].score);
    }
    return 0;
}`
        }
      }
    ],
    pitfalls: [
      '<b>不检查 fopen 返回值</b>：文件不存在时对 NULL 操作会直接崩溃。',
      '<b>忘记 fclose</b>：写入的数据可能停留在缓冲区，程序异常退出会丢数据。',
      '<b>中文路径/编码</b>：Windows 下注意文本模式换行转换与编码（GBK/UTF-8）差异。'
    ],
    summary: 'FILE* 句柄 + fopen/fclose 成对；fgets 读行最安全；二进制读写注意平台差异。'
  }
];

/* ==================================================================
   题库：每章 4 题，共 36 题
   ================================================================== */
const QUESTIONS = [
  /* ---- ch01 ---- */
  {
    id: 'q101', ch: 'ch01', level: '基础',
    stem: '下列关于 <code>int</code> 类型的说法，正确的是？',
    opts: [
      'int 类型占用的字节数在所有平台上都必然是 4 字节',
      'int 类型的大小由编译器和平台决定，标准只规定最小范围',
      'int 变量不能存储负数',
      'int 与 float 可以互相隐式转换，且不会丢失精度'
    ],
    answer: 1,
    explain: 'C 标准只保证 int 至少 16 位、能表示 -32767~32767，具体字节数由实现决定（常见 32/64 位平台上是 4 字节），因此判断大小应使用 sizeof。float 只有约 7 位有效数字，int 转 float 在大数时会丢精度。'
  },
  {
    id: 'q102', ch: 'ch01', level: '基础',
    stem: '执行 <code>int a = 5; scanf("%d", a);</code> 会发生什么？',
    opts: [
      '正常运行，把输入读入 a',
      '编译报错，无法通过编译',
      '把 a 的值 5 当作地址写入，运行时可能崩溃',
      '自动修正为 &a，正常运行'
    ],
    answer: 2,
    explain: 'scanf 需要变量的地址才能写入。这里传入的是 a 的值（5），scanf 会把 5 当作内存地址去写，属于未定义行为，通常导致访问冲突崩溃。正确写法是 scanf("%d", &a)。'
  },
  {
    id: 'q103', ch: 'ch01', level: '进阶',
    stem: '下面代码的输出是？<br><code>char c = \'A\'; printf("%c %d", c + 1, c + 1);</code>',
    opts: ['A 65', 'B 66', 'B 65', 'A 66'],
    answer: 1,
    explain: 'char 本质是小整数，\'A\' 的 ASCII 码是 65。c + 1 得到 66。用 %c 输出时按字符解释→B；用 %d 输出时按整数解释→66。'
  },
  {
    id: 'q104', ch: 'ch01', level: '进阶',
    stem: '关于浮点数比较，下列写法最稳妥的是？',
    opts: [
      'if (a == 0.1)',
      'if (fabs(a - 0.1) < 1e-9)',
      'if (a - 0.1 == 0)',
      'if ((int)a == 0)'
    ],
    answer: 1,
    explain: '0.1 无法用二进制浮点精确表示，直接用 == 比较几乎必然不相等（舍入误差）。工程上判断两浮点数"相等"应比较差值的绝对值是否小于给定精度 eps，如 fabs(a-b) < 1e-9。'
  },

  /* ---- ch02 ---- */
  {
    id: 'q201', ch: 'ch02', level: '基础',
    stem: '<code>int a = 7, b = 2;</code> 则 <code>a / b</code> 与 <code>a % b</code> 的结果分别是？',
    opts: ['3.5 和 1', '3 和 1', '3 和 0.5', '4 和 1'],
    answer: 1,
    explain: '两个整数相除执行整数除法，结果向零截断，7/2 = 3；取模 7%2 = 1。若要得到 3.5，需要写成 (double)a / b。'
  },
  {
    id: 'q202', ch: 'ch02', level: '进阶',
    stem: '<code>int i = 0; if (i != 0 && 10 / i > 1) {...}</code> 这段代码会？',
    opts: [
      '发生除零错误，程序崩溃',
      '因短路求值，右侧不会执行，安全跳过',
      '编译报错',
      '死循环'
    ],
    answer: 1,
    explain: '&& 具备短路特性：左侧 i != 0 为假，整体已确定为假，右侧 10/i 根本不会求值，因此不会除零。这正是利用短路做防御的经典写法；若把顺序写反（10/i > 1 && i != 0）就会崩溃。'
  },
  {
    id: 'q203', ch: 'ch02', level: '进阶',
    stem: '<code>int a = 5; int b = a++ + ++a;</code> 关于 b 的值，下列说法正确的是？',
    opts: [
      'b 一定等于 12',
      'b 一定等于 11',
      '表达式在同一个序列点内多次修改 a，属于未定义行为，结果不可靠',
      '编译必然报错'
    ],
    answer: 2,
    explain: '在同一个表达式中对同一变量多次自增/自减，且中间没有序列点，C 标准将其定义为未定义行为（UB）。不同编译器、不同优化级别可能得到不同结果，实际开发中必须拆成多条语句。'
  },
  {
    id: 'q204', ch: 'ch02', level: '基础',
    stem: '表达式 <code>a & b == 0</code>（a、b 为 int）实际等价于？',
    opts: [
      '(a & b) == 0',
      'a & (b == 0)',
      'a && (b == 0)',
      '编译错误'
    ],
    answer: 1,
    explain: '== 的优先级高于按位与 &，所以先算 b == 0（结果为 0 或 1），再与 a 做按位与。这通常不是作者想要的，正确写法是 (a & b) == 0。'
  },

  /* ---- ch03 ---- */
  {
    id: 'q301', ch: 'ch03', level: '基础',
    stem: '下面代码输出什么？<br><code>int x = 5;<br>if (x &gt; 0);<br>    printf("positive");</code>',
    opts: [
      '什么都不输出',
      '输出 positive',
      '编译错误',
      '输出 positive 两次'
    ],
    answer: 1,
    explain: 'if (x > 0); 后面多了一个分号，if 的语句体是空语句，printf 与 if 无关，会无条件执行，因此输出 positive。这是初学者最典型的"多余分号"陷阱。'
  },
  {
    id: 'q302', ch: 'ch03', level: '进阶',
    stem: '关于 switch 语句，下列说法错误的是？',
    opts: [
      'switch 的表达式必须是整型或字符型',
      'case 后面必须是常量表达式',
      'default 分支必须放在最后',
      '忘记 break 会继续执行后续 case（穿透）'
    ],
    answer: 2,
    explain: 'default 可以放在任意位置，甚至可以省略；它只是"没有匹配时"的兜底分支。其余三项都是 switch 的正确规则：表达式需为整型/字符型（C 中不能是字符串或浮点），case 必须是常量表达式。'
  },
  {
    id: 'q303', ch: 'ch03', level: '进阶',
    stem: '下面代码输出？<br><code>int s = 85;<br>if (s &gt;= 90) printf("A");<br>else if (s &gt;= 80) printf("B");<br>else if (s &gt;= 70) printf("C");</code>',
    opts: ['A', 'B', 'C', '什么都不输出'],
    answer: 1,
    explain: '85 >= 90 为假，继续判断 85 >= 80 为真，输出 B 后整个 else if 链结束，不会再判断 85 >= 70。多分支判断是"命中即停"，条件顺序会影响结果。'
  },
  {
    id: 'q304', ch: 'ch03', level: '基础',
    stem: '<code>int a = 3, b = 8;</code> 表达式 <code>(a &gt; b) ? a : b</code> 的值是？',
    opts: ['3', '8', '11', '0'],
    answer: 1,
    explain: '这是三目运算符：a > b 为假，取第二个值 b，即 8。等价于求两数最大值。'
  },

  /* ---- ch04 ---- */
  {
    id: 'q401', ch: 'ch04', level: '基础',
    stem: '<code>for (int i = 0; i &lt; 10; i++) { if (i == 5) break; }</code> 循环体执行了多少次？',
    opts: ['10 次', '5 次', '6 次', '无限次'],
    answer: 1,
    explain: 'i = 0,1,2,3,4 时循环体各执行一次，i == 5 时遇到 break 立即跳出，因此循环体共执行 5 次（i 从 0 到 4）。注意 break 是跳出整个循环，而不是跳过本次。'
  },
  {
    id: 'q402', ch: 'ch04', level: '进阶',
    stem: '下面哪个循环至少会执行一次循环体？',
    opts: ['for 循环', 'while 循环', 'do-while 循环', '三者都一样'],
    answer: 2,
    explain: 'do-while 先执行循环体、再判断条件，因此无论条件真假都至少执行一次。for 与 while 都是先判断后执行，条件一开始为假时循环体一次也不执行。'
  },
  {
    id: 'q403', ch: 'ch04', level: '进阶',
    stem: '<code>int s = 0; for (int i = 1; i &lt;= 100; i++) { if (i % 3 == 0) continue; s += i; }</code> 求 s 时，下列描述正确的是？',
    opts: [
      '累加了 1~100 所有数',
      '跳过了所有 3 的倍数，其余累加',
      '遇到第一个 3 的倍数就结束循环',
      '只累加了 3 的倍数'
    ],
    answer: 1,
    explain: 'continue 跳过本次循环剩余语句（即跳过 s += i），直接进入下一次迭代；循环不会结束。因此 s 是 1~100 中所有非 3 的倍数之和。若要提前结束才用 break。'
  },
  {
    id: 'q404', ch: 'ch04', level: '基础',
    stem: '下面代码会输出多少个星号？<br><code>for (int i = 1; i &lt;= 3; i++)<br>    for (int j = 1; j &lt;= 4; j++)<br>        printf("*");</code>',
    opts: ['7', '12', '3', '4'],
    answer: 1,
    explain: '外层 3 次、内层每次 4 次，总共 3 × 4 = 12 个星号。嵌套循环的总执行次数是两层次数的乘积（若内层次数不依赖外层）。'
  },

  /* ---- ch05 ---- */
  {
    id: 'q501', ch: 'ch05', level: '基础',
    stem: '关于 C 语言的参数传递，正确的是？',
    opts: [
      'C 同时支持值传递和引用传递',
      'C 只有值传递，形参是实参的副本',
      '数组作为参数时是引用传递',
      '指针作为参数时是引用传递'
    ],
    answer: 1,
    explain: 'C 只有值传递：实参的值被复制给形参。数组名传参时复制的是首地址（指针的值），所以函数能通过地址修改原数组，但这仍然是值传递，不是引用传递（C++ 才有引用）。'
  },
  {
    id: 'q502', ch: 'ch05', level: '进阶',
    stem: '下面函数调用后，x 的值是？<br><code>void f(int a) { a = 100; }<br>int x = 1; f(x);</code>',
    opts: ['100', '1', '0', '未定义'],
    answer: 1,
    explain: 'f 的形参 a 是 x 的副本，函数内把 a 改成 100 不影响 x，因此 x 仍为 1。若要修改 x，应传地址：void f(int *a) { *a = 100; }，调用 f(&x)。'
  },
  {
    id: 'q503', ch: 'ch05', level: '进阶',
    stem: '递归函数必须满足的两个条件是？',
    opts: [
      '有返回值 + 有参数',
      '有终止条件 + 每次递归向终止条件收敛',
      '必须有全局变量 + 必须有循环',
      '必须用 static 修饰'
    ],
    answer: 1,
    explain: '递归要有"出口"（终止条件），并且每次递归调用都要让问题规模变小、最终能到达出口，否则会无限递归导致栈溢出。'
  },
  {
    id: 'q504', ch: 'ch05', level: '基础',
    stem: '函数声明 <code>int add(int, int);</code> 的作用是？',
    opts: [
      '定义函数并分配内存',
      '告诉编译器函数的名称、参数与返回类型，供调用前检查',
      '调用函数',
      '声明一个全局变量'
    ],
    answer: 1,
    explain: '函数原型（声明）只提供接口信息：返回类型、函数名、参数类型，使编译器在调用点能做类型检查；真正的函数体在定义处。定义只能有一次，声明可以多次。'
  },

  /* ---- ch06 ---- */
  {
    id: 'q601', ch: 'ch06', level: '基础',
    stem: '<code>int a[5];</code> 合法的下标范围是？',
    opts: ['1~5', '0~5', '0~4', '1~4'],
    answer: 2,
    explain: 'C 数组下标从 0 开始，长度为 5 的数组合法下标是 0、1、2、3、4。访问 a[5] 属于越界，编译器不检查，但会破坏相邻内存，是很多诡异 bug 的根源。'
  },
  {
    id: 'q602', ch: 'ch06', level: '进阶',
    stem: '<code>char s[10] = "abc";</code> 则 <code>strlen(s)</code> 与 <code>sizeof(s)</code> 分别是？',
    opts: ['3 和 10', '4 和 10', '3 和 4', '4 和 4'],
    answer: 0,
    explain: 'strlen 统计到 \'\\0\' 之前的字符数，为 3；sizeof 是数组占用的字节数，char[10] 为 10。注意 "abc" 实际占 4 字节（含结尾 \\0），但 sizeof 看的是数组容量。'
  },
  {
    id: 'q603', ch: 'ch06', level: '进阶',
    stem: '二分查找能正确工作的前提是？',
    opts: [
      '数组元素必须是整数',
      '数组必须已按相同规则有序',
      '数组长度必须是 2 的幂',
      '数组不能有重复元素'
    ],
    answer: 1,
    explain: '二分查找每次用中间元素与目标比较，据此舍弃一半区间，这依赖"有序"这一前提。若数组无序，舍弃的一半可能包含目标，结果就错了。时间复杂度 O(log n)。'
  },
  {
    id: 'q604', ch: 'ch06', level: '基础',
    stem: '比较两个字符串 <code>s1</code>、<code>s2</code> 是否内容相同，应使用？',
    opts: ['s1 == s2', 'strcmp(s1, s2) == 0', 's1.equals(s2)', 'sizeof(s1) == sizeof(s2)'],
    answer: 1,
    explain: '数组名比较的是首地址，s1 == s2 判断的是"是否同一个数组"，不是内容。strcmp 逐字符比较，返回 0 表示完全相同。C 中没有 String 类，s1.equals 是 Java 的写法。'
  },

  /* ---- ch07 ---- */
  {
    id: 'q701', ch: 'ch07', level: '基础',
    stem: '若有 <code>int x = 10; int *p = &x;</code>，则 <code>*p</code> 的值是？',
    opts: ['x 的地址', '10', 'p 的地址', '0'],
    answer: 1,
    explain: 'p 保存 x 的地址，*p 是"解引用"：取出该地址上存储的值，即 10。&x 是地址，p 是地址，*p 是值。'
  },
  {
    id: 'q702', ch: 'ch07', level: '进阶',
    stem: '<code>int a[5]; int *p = a;</code> 则 <code>*(p + 3)</code> 等价于？',
    opts: ['a[4]', 'a[3]', 'a[0] + 3', '编译错误'],
    answer: 1,
    explain: '指针加法按"元素"移动：p + 3 指向 a[3] 的地址，解引用即 a[3]。等价写法还有 p[3]。注意移动的字节数是 3 * sizeof(int)。'
  },
  {
    id: 'q703', ch: 'ch07', level: '进阶',
    stem: '下面代码的主要问题是？<br><code>int *p = (int *)malloc(10 * sizeof(int));<br>p[0] = 1;<br>/* 程序继续运行，未 free */</code>',
    opts: [
      'malloc 参数错误',
      '只申请了 10 个字节',
      '忘记 free 造成内存泄漏',
      'p[0] 赋值越界'
    ],
    answer: 2,
    explain: 'malloc(10 * sizeof(int)) 申请了足够空间，p[0] 合法。问题在于使用完没有 free(p)，这块堆内存直到进程结束都不会被回收，长期运行会持续增长——即内存泄漏。'
  },
  {
    id: 'q704', ch: 'ch07', level: '基础',
    stem: 'free(p) 之后，正确的做法是？',
    opts: [
      '继续使用 p 访问数据',
      '立即把 p 置为 NULL，避免悬空指针',
      '再次 free(p) 以确保释放干净',
      '把 p 强制转换为 int'
    ],
    answer: 1,
    explain: 'free 后 p 仍保存原地址，但该内存已归还，继续访问是未定义行为（悬空指针）。应 p = NULL。重复 free 同一指针（double free）同样会导致堆损坏。'
  },

  /* ---- ch08 ---- */
  {
    id: 'q801', ch: 'ch08', level: '基础',
    stem: '若有 <code>Student s; Student *p = &s;</code>，访问成员 age 的正确写法是？',
    opts: ['p.age', '(*p).age 或 p-&gt;age', 'p->age 只能用于数组', '*p.age'],
    answer: 1,
    explain: '通过指针访问成员有两种等价写法：(*p).age 和 p->age。*p.age 会被解析为 *(p.age)，语义错误（. 的优先级高于 *）。'
  },
  {
    id: 'q802', ch: 'ch08', level: '进阶',
    stem: '<code>struct A { char c; int i; };</code> 在常见 32/64 位平台上 sizeof(struct A) 通常是？',
    opts: ['5', '8', '4', '12'],
    answer: 1,
    explain: '成员 c 占 1 字节，但 int 需要 4 字节对齐，编译器在 c 后填充 3 字节，总大小 8。这就是内存对齐：结构体大小往往大于成员大小之和。'
  },
  {
    id: 'q803', ch: 'ch08', level: '进阶',
    stem: '关于共用体 union，正确的是？',
    opts: [
      '所有成员各占独立内存',
      '所有成员共享同一块内存，大小等于最大成员',
      'union 不能包含数组',
      'union 的大小等于所有成员大小之和'
    ],
    answer: 1,
    explain: '共用体的成员从同一地址开始存放，任一时刻只有一个成员的值有效，大小由最大成员决定（考虑对齐）。结构体才是各成员独立占空间、大小为各成员之和加填充。'
  },
  {
    id: 'q804', ch: 'ch08', level: '基础',
    stem: '判断两个结构体变量内容是否相同，正确做法是？',
    opts: [
      '直接用 == 比较',
      '逐成员比较，或 memcmp（需注意填充字节）',
      '比较它们的地址',
      '用 strcmp 比较'
    ],
    answer: 1,
    explain: 'C 不允许对结构体使用 ==。应逐成员比较；用 memcmp 虽然快，但结构体中的填充字节内容不确定，可能导致"内容相同却判为不同"，需要谨慎。'
  },

  /* ---- ch09 ---- */
  {
    id: 'q901', ch: 'ch09', level: '基础',
    stem: '<code>fopen("a.txt", "w")</code> 打开失败时返回？',
    opts: ['0', 'NULL', '-1', '空字符串'],
    answer: 1,
    explain: 'fopen 失败返回空指针 NULL。必须判断 if (fp == NULL) 再使用，否则对 NULL 调用 fprintf/fclose 会崩溃。可用 perror 输出失败原因。'
  },
  {
    id: 'q902', ch: 'ch09', level: '进阶',
    stem: '模式 <code>"a"</code> 与 <code>"w"</code> 的区别是？',
    opts: [
      '没有区别',
      '"a" 追加写入（文件不存在则创建），"w" 清空后写入',
      '"a" 只能读，"w" 只能写',
      '"a" 打开二进制，"w" 打开文本'
    ],
    answer: 1,
    explain: '"w" 会截断文件（内容清空）再写；"a" 在文件末尾追加，不会破坏原有内容，文件不存在时同样会创建。记录日志通常用 "a"。'
  },
  {
    id: 'q903', ch: 'ch09', level: '进阶',
    stem: '按行读取文本文件，最安全的函数是？',
    opts: ['gets', 'fgets', 'scanf', 'getchar'],
    answer: 1,
    explain: 'fgets 需要传入缓冲区大小，能防止缓冲区溢出，且保留换行符便于处理。gets 不检查长度，已被 C11 从标准中移除，严禁使用。'
  },
  {
    id: 'q904', ch: 'ch09', level: '进阶',
    stem: '程序向文件写入数据后没有调用 fclose 就异常退出，最可能的结果是？',
    opts: [
      '文件一定完整',
      '缓冲区中未刷新的数据可能丢失',
      '文件被自动删除',
      '下次打开会报错'
    ],
    answer: 1,
    explain: '标准 I/O 带缓冲区，fprintf/fwrite 的数据先写入用户态缓冲区，fclose（或 fflush）时才真正落盘。异常退出时缓冲区来不及刷新，最后一部分数据会丢失。'
  }
];
