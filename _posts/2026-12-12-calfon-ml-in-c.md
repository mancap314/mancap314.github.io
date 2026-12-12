---
layout: post
comments: true
author: Manuel Capel
title: Calfon for classical machine learning in pure C, fast and ergonomic
date: 2026-12-12
categories: [C,machine learning]
---

Data wrangling, modelling and plotting in pure C, with top performance and user-friendly ergonomics, that you can even use in Jupyter notebooks (powered by a persistent LLVM `clang-repl` kernel): that's now possible with [calfon](https://github.com/mancap314/calfon).

It actually combines three libraries:
1. [crunch](https://github.com/mancap314/crunch) for data-wrangling. It allows you to do the usual operations: filtering, group-by etc. Think [pandas](https://pandas.pydata.org/), [pyarrow](https://pypi.org/project/pyarrow/) or Rust's [polars](https://docs.rs/polars/latest/polars/).

2. [crater](https://github.com/mancap314/crater) for classical machine-learning algorithms such as linear regression, random forests, etc. Think [scikit-learn](https://scikit-learn.org/stable/).

3. [cyplot](https://github.com/mancap314/cyplot) for scientific plotting. It is designed to be very close to [ggplot2](https://ggplot2.tidyverse.org/) in its [grammar of graphics](https://en.wikipedia.org/wiki/Wilkinson%27s_Grammar_of_Graphics) syntax and output. It also includes 3D plotting. See the [gallery](https://github.com/mancap314/cyplot/blob/main/docs/gallery/README.md).

![3d surface with cyplot](/assets/cyplot_surface3d.png)

## Performance
This machine-learning framework puts a great emphasis on performance (that's C, after all). Many optimization techniques have been used: multithreading, SIMD, arena allocation where it was relevant.

### crunch 
crunch has been benchmarked mostly against Rust's polars, which is a reference in terms of fast data-wrangling. crunch beats polars on every benchmark (at least locally on a 5M rows dataset), see [benchmark](https://github.com/mancap314/crunch#benchmarks--verification). Well, crunch is actually faster than every other library tested on all these benchmarks: not only vs. polars, but also vs. pyarrow and R dplyr.

### crater
Regarding crater this is interesting: it is often said that it's not important that scikit-learn is a Python (slow) library, because the backend is in C (fast). Actually rewriting it in pure C shows quite large performance gains against scikit-learn, up to 42x faster in the case of linear regression, see [benchmark](https://github.com/mancap314/crater#head-to-head-benchmarks-vs-scikit-learn-191).

### cyplot
cyplot has been benchmarked mostly against ggplot2: cyplot is between 3x and 20x faster than ggplot2 (see [benchmark](https://github.com/mancap314/cyplot/blob/main/docs/benchmarks.md)).

## Ergonomic syntax

A few weeks ago I stumbled by chance on a Google blog article about [fluent interface in C](https://opensource.googleblog.com/2026/11/fluent-interface-in-c-look-ma-no-this.html). I find it great, as it lets you chain instructions in an intuitive and constructive way. This comfort is a given in other programming languages such as C++, Rust, or even R (think dplyr with `%>%` or `|>` chaining). However there was no such thing in C. To put it simply: if you want to perform `do()` on `A`, then `then()` and finally `finally()`, the usual way to do it in C was `finally(then(do(A)))`. With this fluent interface, you can perform `A->do()->then()->finally()` in pure C!

For data wrangling with `crunch`, it looks like:

```c
CrTable *big = cr_df_from_table(sales)
    ->filter(cr_ge(col("qty"), lit_i64(2)))
    ->mutate(exprs(as("revenue", cr_mul(col("qty"), col("price")))))
    ->arrange(keys(desc("revenue")))
    ->collect();
```

And for plotting with `cyplot`:

```c
cyplot(mpg, aes("class", .fill = "drv"))
        ->geom_bar()
        ->labs(.title = "Cars per class", .fill = "drive")
        ->theme_minimal()
        ->save_png("bars.png", 800, 600);
```

If an error happens in the middle of the chain, it is also gracefully handled.

## Conclusion
C can offer great performance, that has always been clear, but now also comfortable ergonomics. My goal was to make those libraries also easy to use for practitioners without strong programming background. Hope you will enjoy them :)

You can also try it now without any installation on [Google Colab](https://colab.research.google.com/github/mancap314/calfon/blob/main/notebooks/colab_quickstart.ipynb).