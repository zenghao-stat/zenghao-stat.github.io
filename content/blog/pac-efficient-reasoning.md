---
title: "Predictive Inference for Faster LLM Reasoning"
createdAt: 2026-12-25
updatedAt: 2026-12-27
topic: Predictive Inference
excerpt: "Predictive inference uses predictions to make claims about outcomes we have yet to see. How can we decide when a language model can skip a long chain of reasoning? What if we keep revising that decision as new questions arrive?"
tags:
  - Predictive Inference
  - Efficient Reasoning
---

The map says *30 minutes to the station*. You have a train to catch. How much extra time should you allow?

Suppose two maps give you the same estimate. One usually gets the trip right to within a minute. The other often underestimates it by ten minutes. You would probably leave earlier with the second map.

The prediction is the same. What you can infer from it depends on the errors the map has made in the past.

## One trip or a year of trips?

We want to arrive on time at least nine times out of ten. Take 99 past trips and subtract the map’s forecast from the actual time for each one. A trip that took 34 minutes when the map said 30 gives a delay of four minutes.

Sort the delays. Suppose the 90th is six minutes. Add six minutes to the forecast and we get **36 minutes** for today’s trip.

Why the 90th? Slip the next delay into the sorted list. If the 100 trips are exchangeable, so their joint distribution is unchanged by reordering them, the new delay is equally likely to take any rank when there are no ties. In 90 of the 100 positions, it falls at or below our cutoff. Including ties can only help.

Now imagine the station runs a shuttle. The dispatcher uses those same 99 trips to set the time buffer **once**, then keeps it for a year. Can she count on at least 90% of future trips arriving on time?

Perhaps the 99 trips included very few bad traffic days. If the resulting buffer is too small, every passenger for the next year lives with that choice. Running more shuttles will tell us how far off we were. It will never fix the timetable.

We can work out exactly how often this happens if the delays are independent draws from the same continuous distribution. Imagine many dispatchers, each with her own 99 trips. Each chooses a buffer and keeps it. The curve below shows how their true on-time rates vary.

<!-- coverage-figure -->

Using the 90th delay, the long-run on-time rate averages 90% across dispatchers. Yet **46.4% of them end up below 90%**. Some miss by very little. The dispatcher gets to use just one timetable, so the average across timetables leaves her question open.

Suppose we want at most 5% of dispatchers to fall short. The 94th delay still leaves **6.1%** below target. The 95th brings it down to **2.5%**. Passengers leave earlier, and the dispatcher gets the stronger guarantee she needs.

### A predictive inference machine

The map predicts how long a trip will take. The past errors tell us what we can safely infer from that prediction. We can separate these two jobs even when we have no idea how the map works.

In general, fix a predictor $m$ and set aside *calibration data* $D=\{(X_i,Y_i)\}_{i=1}^n$. A predictive inference machine uses $m(x)$ and $D$ to make a statistical claim about a future outcome $Y$ or a function of it. One possible output is a set $C_D(x)$ of plausible values for $Y$.

In [split conformal prediction](https://arxiv.org/abs/2107.07511), a score $s(x,y)$ measures the prediction error we care about. For the trip, $s(x,y)=y-m(x)$. Only delays matter.

For a target error rate $\varepsilon$, take the calibration score at rank $\lceil(n+1)(1-\varepsilon)\rceil$ as the cutoff $\hat q$, using infinity if the rank exceeds $n$. Keep every outcome that passes the test.

$$
C_D(x) = \bigl\{ y \mid s(x,y) \leq \hat q \bigr\}.
$$

For our map, this means $y\leq m(x)+\hat q$. The same rank argument gives a general coverage guarantee under exchangeability.

$$
\Pr\nolimits_{D,X,Y}\bigl\{ Y \in C_D(X) \bigr\} \geq 1-\varepsilon.
$$

Look at the subscript in [Equation (2)](#eq-2). Both the past trips $D$ and the next trip $(X,Y)$ are random. This *marginal coverage* guarantee answers the first question.

### What the dispatcher needs

Give a late trip a loss of one and an on-time trip a loss of zero. For a fixed timetable, its *risk* is the average loss on future trips. The dispatcher wants a procedure that rarely hands her a timetable with risk above 10%.

That puts the uncertainty in a different place. **How often will a small sample lead us to adopt a bad rule?** [Risk-controlling prediction sets](https://arxiv.org/abs/2101.02703) address this question. The same issue comes up whenever we learn a rule once and use it many times.

## Offline PAC Reasoning

Suppose a large language model (LLM) will answer a million math questions. Before the first request arrives, we have time to check a few hundred examples. Can we use those examples to decide when a quick answer will do?

Start with the **offline** version. We set the sample size in advance, use those questions to choose a rule, then keep the rule fixed. This is the dispatcher setting one timetable for the year. [Later we’ll let the rule change after every question](#section-05).

In [Probably Approximately Correct (PAC) Reasoning](https://arxiv.org/abs/2510.09133v4), a reference model $f$ works through the problem. A fast model $\tilde f$ answers directly. We want to know what we lose when we use the fast prediction in place of the reference answer.

There is an awkward fact about this question. To find out whether we needed the slow answer, we have to pay for it. **The decision that saves work also hides the evidence that would tell us whether we made a mistake.**

We can buy that evidence on the calibration sample. Check both answers against the solution. Charge a loss of one if the slow model was right and the fast model was wrong, and zero otherwise. This counts correct answers we gave up. A question both models miss adds no loss relative to the reference.

### What PAC efficiency means

Let $\hat f$ be the rule we learn from the sample. For a fresh question $X$, write $\ell$ for the loss we just defined. Hold the rule fixed and average over future questions.

$$
R(\hat f) = \mathbb{E}_X\bigl[\ell\bigl(f(X), \hat f(X)\bigr)\bigr].
$$

Now repeat the calibration. Each new sample can give us a different rule, with a different risk. We call the result **$(\varepsilon,\alpha)$-PAC efficient** if

$$
\Pr\nolimits_D\bigl\{ R(\hat f) \leq \varepsilon \bigr\} \geq 1-\alpha.
$$

Suppose we set $\varepsilon=3\%$ and $\alpha=5\%$. The two parts of the name tell us how to read the formula.

- *Approximately correct* refers to questions. A rule within our limit gives up at most three correct answers per hundred questions on average.
- *Probably* refers to calibration. At least 95% of fresh calibration runs must produce a rule within that limit. This includes any random sampling we do during calibration.

This is the same distinction the dispatcher faced. The 95% refers to how reliably we choose a rule. It says nothing about whether today’s answer is correct. And we still need to measure cost. Always asking the slow model satisfies [Equation (4)](#eq-4) perfectly and saves nothing.

### Which predictions can we use?

The fast model gives us an answer and an uncertainty score $U(x)$. Lower scores mean greater confidence. Fix the models, how they generate answers, the score and the loss before calibration. For a threshold $u$, keep the fast answer below the cutoff and ask the slow model otherwise.

$$
f_u(x) =
\begin{cases}
\tilde f(x), & U(x) < u,\\
f(x), & U(x) \geq u.
\end{cases}
$$

Write $L(x)=\ell(f(x),\tilde f(x))$ for the loss from using the fast prediction. We incur it only when we keep that answer. The risk of this rule is

$$
R(u) = \mathbb{E}_X\bigl[L(X)\,\mathbf{1}\{U(X) < u\}\bigr].
$$

The score has one job here. It puts the questions in order. Replace every score and cutoff by its cube. A score of 0.2 becomes 0.008, yet every decision stays the same. The evidence for the risk comes from the losses we checked.

Imagine trying the rule on 100 math problems. We keep 60 fast answers and send 40 questions to the slow model. Checking both models on all 100 problems lets us see what happened.

<!-- answer-grid -->

Three questions went from right to wrong. That is **3%** of all questions, or **5%** of the 60 for which we kept the fast answer. Two other questions went from wrong to right, so the net drop in accuracy was just **one percentage point**.

The 3% figure estimates $R(u)$. We count all 100 questions, including the 40 that went to the slow model. A gain on one problem cannot undo a mistake on another.

## Why three errors can be too many

Suppose 3% is our limit. We observed exactly three added errors out of 100. Should we put this rule into use?

Turn the question around. Imagine we knew the rule’s true risk was **5%**. Across a million questions we would expect about 50,000 added errors, some 20,000 above our budget. How often would a sample of 100 questions make that rule look good enough?

Fix the rule in advance and draw questions independently from the same population. The number of added errors follows a binomial distribution, $K\sim\mathrm{Binomial}(100,0.05)$. The chance of seeing three or fewer is **25.8%**. A rule that exceeds our budget would pass a check based on the observed rate about one time in four.

If all we want is a report on these 100 questions, “three added errors” is a complete answer. Once we use that report to decide whether to deploy the rule, a second error becomes possible. **Our check can approve a rule that exceeds the limit.** This is the error we want to keep below 5% across calibration runs.

An [exact one-sided binomial bound](https://arxiv.org/abs/2101.02703) asks how high the risk could be before a result this good would be unusual. With three errors in 100, the 95% upper confidence limit is **7.57%**. We lack the evidence to put the rule below 3%. With zero errors, the upper limit falls to **2.95%** and the same check passes.

<!-- approval-figure -->

With 100 questions and a true risk of 5%, the stricter check cuts the chance of approval from 25.8% to **0.6%**. Why does it work for *every* risk above 3%? Even at the boundary, the chance of zero errors is $0.97^{100}\approx4.76\%$. As the true risk rises, that chance only gets smaller.

Now try a rule with a true risk of **1%**. It easily meets our goal, yet the stricter check approves it only **36.6%** of the time. If we can check 500 questions instead, the same exact method allows up to eight errors and approves this good rule **93.3%** of the time. Collecting more evidence can save computation without raising the risk limit.

### Why stop at the first failure?

So far we fixed one rule before looking at the data. In practice, we use the same questions to **choose** how much reasoning to skip. Trying many rules and keeping the most promising one gives us more chances to be fooled by a lucky sample.

In PAC Reasoning, we fix a list of cutoffs before calibration. Raising the cutoff keeps all the fast answers we already accepted and may add a few more. Because each loss is nonnegative, the true risk can only stay flat or rise.

We test the cutoffs from smallest to largest. Stop at the first upper bound above the limit and take the last passing cutoff. If none passes, use the slow model. If all pass, take the largest.

Imagine that the first two cutoffs meet our target and the third is the first to exceed it. We cannot see these true risks. But to end up at **any** unsafe cutoff, we must mistakenly pass the third. A valid 95% upper bound at that one fixed position limits the chance of this happening to 5%.

The argument works wherever the first unsafe cutoff lies. Its position is fixed by the population and the list, even though we do not know it. Skipping a failed test to look for a better result later would break the argument.

### Does the bound work?

There is a way to check the 5% claim directly. In a simulation we know the population, so we can see when a chosen cutoff really does exceed the limit.

In a [simulation with rare errors](https://arxiv.org/pdf/2510.09133v4#page=32), the risk limit was 1%. We checked all 500 questions in each sample. A normal approximation selected an unsafe cutoff in **117 of 1,000** runs. The exact binomial method did so in **43**. A Hoeffding bound gave **zero** observed violations, but it sent every question to the slow model.

All three methods aimed for the same 5% limit on bad calibration runs. The normal approximation relies on a large-sample argument and can struggle when errors are rare. The exact calculation above requires independent, fully observed binary losses. Partial checks with unequal sampling weights need a bound that accounts for those weights.

### What did we save on MATH-500?

On a real benchmark, we can check answers and count tokens, but we no longer know the true risk. We asked Qwen3-4B-Instruct-2507 first and called Qwen3-4B-Thinking-2507 when needed. We used a score based on the fast model’s logits and set $\varepsilon=3\%$ and $\alpha=5\%$. [Table 1](https://zenghao-stat.github.io/pages/pac_reasoning/paper.pdf#page=9) reports the averages over 100 runs.

| Method | Added errors | Slow calls | Tokens saved |
| :--- | ---: | ---: | ---: |
| Empirical loss alone | 3.51% | 6.04% | 61.52% |
| PAC Reasoning | 2.06% | 21.48% | 37.61% |

The rule based on observed loss alone missed our 3% target on average. PAC Reasoning brought the average down to 2.06% and still skipped nearly four out of five slow calls. Why did we save only about two out of five tokens?

We pay for a fast answer every time. Sometimes we pay for both answers. If a fast call costs $c_{\mathrm{fast}}$ on average and a slow call costs a fixed $c_{\mathrm{slow}}$, we save money only when the expected cost of the calls we skip exceeds the cost of asking the fast model.

$$
c_{\mathrm{fast}} < \Pr\bigl\{U(X) < u\bigr\}\,c_{\mathrm{slow}}.
$$

In practice, answers vary in length. For the table above, we calculated the fraction of tokens saved on each question relative to the slow model, then averaged those fractions. These figures cover use after calibration. The extra answers we paid for during calibration have to be spread over future requests.

We measured elapsed time separately. In the setup used for [Table 7](https://zenghao-stat.github.io/pages/pac_reasoning/paper.pdf#page=27), the total across the MATH-500 test questions fell from 266,400 to 82,200 seconds. How long one user waits depends on the hardware and how many requests run at once.

### Why did only 89 runs pass?

In [Table 6](https://zenghao-stat.github.io/pages/pac_reasoning/paper.pdf#page=26), only 89 of 100 runs had a test loss at or below 3%. How does that square with 95% confidence?

The simulation counted rules whose **true risk** exceeded the limit. The benchmark counted runs whose **test loss** stayed within it. The same sampling noise that can make a bad rule look good can make a good rule look bad. The 89 runs alone can neither establish nor refute the 95% guarantee.

We can now change the offline problem in two ways. First, we might want the rule to work for each subject. Second, we might want to keep learning from new questions after deployment. Both changes force us to say exactly what our 95% covers.

## What if the risk varies by subject?

Suppose we knew the overall risk exactly. Would that settle the matter for a student who only asks geometry questions?

Imagine 90% of questions are algebra and 10% are geometry. If the added error rates are 2% and 20%, the overall rate is $0.9\times2\%+0.1\times20\%=3.8\%$. We meet a 5% target while losing one geometry question in five. More data would confirm this gap. To change it we have to change what the guarantee covers.

[Group calibration](https://arxiv.org/abs/2601.22790v1) lets us ask how well the rule works within each group. When the groups are known, Group PAC (G-PAC) picks a threshold for each one. Clustered PAC (C-PAC) learns the groups from a separate sample before calibration. Each guarantee covers one group, and we count all questions in that group in the denominator.

On ZebraLogic, a single threshold saved 27.65% of tokens on average. G-PAC saved 10.90%. Both used Qwen models and a score based on logits, with $\varepsilon=8\%$ and $\alpha=5\%$.

What did the extra tokens buy us? For each group, we measured how far its average loss exceeded 8%, counting zero for any group within the limit. The sum of those excesses fell from 10.30 percentage points to zero. Every group’s average was now within the limit, even though individual answers could still be wrong.

### Seven subjects, no savings

In [a separate paper](https://arxiv.org/abs/2512.03057v3), Bingyi Jing and I asked for a stronger guarantee. We wanted a single calibration run to keep the risk within bounds for **all seven subjects** in MATH-500 at once.

We made 100 random splits, each with 250 questions for calibration and 250 for evaluation. With both $\varepsilon$ and $\alpha$ set to 5%, our groupwise binomial test sent **every test question** to the slow model.

To see why, fix a candidate threshold. If a subject’s true added error rate is 5%, the chance of seeing zero added errors in $m$ independent questions is still $0.95^m$. We split the 5% failure budget equally among the seven subjects. Even with a perfect record, a subject can pass this test only if

$$
(1-\varepsilon)^m \leq \frac{\alpha}{7}.
$$

<!-- sample-size -->

At 5% tolerance, each subject needs at least **97 calibration questions** to have a chance of passing. The largest group we saw in any split had just **73**.

Move the tolerance to 10% and the minimum drops to 47. In the experiment, the slow model’s average call rate fell to 70.43% at that setting. These sample sizes depend on the binomial test we chose and how we split the failure budget.

### What about a single question?

In the paper’s setting, each input has a fixed loss. Call an input unsafe if $L(x)>\varepsilon$. Accepting the fast answer on that input would exceed the limit all by itself.

For almost every such input, a pointwise guarantee forces us to call the slow model with probability at least $1-\alpha$ over repeated calibrations. We still have room to save work on safe inputs.

## Online B-PAC and anytime validity

In the offline example, 100 questions often gave us too little evidence. Five hundred worked much better. But why wait for the 500th question if the first 200 already look convincing?

Imagine a team that starts with the slow model and checks the results after each request. The moment a faster rule passes the test, the team starts using it. If more evidence comes in, they may change the cutoff again. **Now the data choose both the rule and the time we adopt it.**

### What goes wrong if we keep looking?

Let’s isolate the effect of timing. Fix one candidate rule and check both models on every question. We can see every loss, and we never have to choose between cutoffs.

Suppose the true added error rate is 3.1%, just above our 3% limit. Use the [exact check from Figure 3](#false-approval). At 100 questions it takes zero errors to pass. At 500 it takes eight or fewer. A run with no errors in the first 100 and ten in the next 400 passes early and fails at the end. If we act on the first pass, the damage is already done.

Across independent streams of 500 questions, the chance of approving this unsafe rule is **2.7%** if we check only at the end. Checking after every question and accepting the first pass raises it to **12.8%**. The questions, the model and the test are the same. Only the timing changed.

### One guarantee for the whole sequence

Let $r_t$ be the population risk of the rule selected after $t$ observations, including any random checks the rule will make on a fresh request. The offline guarantee in [Equation (4)](#eq-4), applied separately at each sample size, would give us

$$
\forall t,\quad \Pr\{r_t \leq \varepsilon\} \geq 1-\alpha.
$$

Move “for every $t$” inside the probability. This is the **anytime-valid** guarantee we want online.

$$
\Pr\{\forall t,\ r_t \leq \varepsilon\} \geq 1-\alpha.
$$

The first statement lets us pick a time before seeing the data. The second covers the whole sequence of updates at once. With $\alpha=5\%$, the chance of *ever* adopting an unsafe rule is at most 5%, even if we choose when to stop by watching the results.

<!-- anytime-figure -->

The blue line comes from a simple bet. We start with one unit and carry the balance forward after each question. We approve the rule when the balance reaches 20. Why 20? We’ll see how it comes from the 5% limit once we account for the answers we skip.

### Who checks the fast answers?

There is a second problem once we start saving work. Return to the [100 problems in Figure 2](#added-errors). We ran both models on all 100 to check our example. In use, we would see both answers only on the 40 questions sent to the slow model. Our added loss on those 40 was zero by design.

**All three mistakes disappear from the record we would use to update the rule.** Even a million more requests under the same policy would leave the same blind spot.

<!-- audit-figure -->

[Betting Probably Approximately Correct (B-PAC) Reasoning](https://proceedings.mlr.press/v306/yu26bm.html) tackles both problems. It calls the slow model on a random share of questions that would otherwise get a fast answer. On a check, it uses the slow answer and learns what the fast answer would have cost.

If the chance of a check is 10%, a checked case gets a weight of ten. Take one of our three mistakes. With probability 0.1 we see it and count ten. Otherwise we count zero. Its average contribution is one. That recovers the mistake the fast model **would have made**.

There is one more adjustment. A check replaces the fast answer with the slow one. At a 10% check rate, only 90% of those potential mistakes reach the user. When the check rate varies, B-PAC uses the lowest planned rate to get a conservative bound on the risk.

### Why betting works

For each candidate cutoff $u$, start an account with one unit. Before the next question arrives, choose a nonnegative stake using only the past. The account grows when the estimated loss is below the limit and shrinks when it is above. The stake must keep the balance nonnegative.

For independent requests from the same distribution, B-PAC chooses the payoff so that an unsafe cutoff’s balance cannot grow **in expectation given the past**. This is a *test supermartingale*. It can still get lucky. Ville’s inequality bounds just how lucky. Starting from one, the chance of **ever reaching** $1/\alpha$ is at most $\alpha$. That gives us the threshold of 20 when $\alpha=5\%$.

Now bring back the [first unsafe cutoff](#section-03). After each request, B-PAC chooses the largest cutoff for which the balance at that cutoff and every smaller cutoff is at least 20. If none qualifies, it uses the slow model. To choose any unsafe cutoff at any time, the first unsafe one must have reached 20 at least once. That single event covers every update.

This is the argument behind [Theorem 4.2](https://arxiv.org/html/2601.22446v2#S4.SS1). It controls the risk of the rules we choose. A short run of actual answers can still have more errors than the limit. If the request distribution changes, [Theorem 5.1](https://arxiv.org/html/2601.22446v2#S5.SS2) uses a different selection rule and bounds a weighted average of past conditional risks. It cannot promise what a new kind of question will bring tomorrow.

### How to score a mixed stream

For Figure 1 of the B-PAC paper, we selected 4,379 open-ended Magpie prompts on which a judge model scored the slow answer higher. We mixed in 100 BIG-Bench Hard (BBH) questions that the slow model answered correctly.

We used the judge’s scores for Magpie and known answers for BBH. The 8% tolerance applies to the loss we defined for that mix of tasks. It has a different meaning from the added error rate on math problems.

On this filtered stream, with $\alpha=10\%$, B-PAC called the slow model on 18.99% of requests. It used **58.63% of the tokens** the slow model alone would have used. Here we summed tokens across the whole stream before taking the ratio. The earlier MATH-500 table gave each question equal weight.

## What if we have a prior?

In [Figure 6](#missing-answers), we checked one fast answer in ten at random. Now suppose a person can review one question in ten. Would we still draw lots?

A random check helps us learn about mistakes we would otherwise miss. But if the aim is to *prevent* as many mistakes as possible, we’d like to know **which questions need help most**.

What if we save those reviews for cases where the two best answers are nearly tied? [Huang, Hou, and Tan](https://arxiv.org/abs/2606.29203) study this question in **best-arm identification with abstention**. How much we gain depends on how often those near ties occur.

### When can we say “I don’t know”?

Imagine two candidate answers to one question. We can ask a grader to score either answer, but the scores are noisy. We have $T$ scores to spend in total. We can use the scores so far to decide which answer to grade next.

Each candidate is an *arm* with an unknown mean score $\mu_i$. The arm with the highest mean is $a^\star$. Our final decision $\hat a_T$ can be a guess at the winner or an abstention, written $\bot$. The paper ends at that decision. In our example, a person takes over when we abstain.

Here is where the **prior** enters. Each new task comes with a new set of means drawn from a known distribution $\nu$. It tells us how often we should expect a close race before we see a single score. Both probabilities below average over the tasks, the noisy scores and any random choices we make.

$$
\begin{aligned}
A_T &= \Pr\nolimits_\nu\{\hat a_T=\bot\} \leq \beta,\\
E_T &= \Pr\nolimits_\nu\{\hat a_T\notin\{a^\star,\bot\}\}.
\end{aligned}
$$

Here $\beta$ limits how often we can abstain. The earlier $\alpha$ limited how often calibration could give us an unsafe rule.

We want to make $E_T$ as small as possible. If we abstain on ten out of 100 tasks and pick the wrong arm on two others, our observed *undetected error* rate is **2 out of 100**. Dividing by the 90 recommendations would answer a different question.

### Why near ties matter

Suppose one answer leads by a full point. More scores soon make the winner clear. Now suppose it leads by a hundredth of a point. To see that gap with the same precision relative to its size, we need about **10,000 times as many scores** if the noise stays the same.

With $T$ scores, the noise in a balanced comparison shrinks like $1/\sqrt{T}$. Each time we increase $T$, a fresh set of tasks still has gaps that small. Under the paper’s Gaussian prior, the share of these tasks also scales like $1/\sqrt{T}$. If we must always pick a winner, these close races keep the average error from falling any faster.

Compare two rules with the same budget for review. One defers at random. The other defers when the two sample means are closest. Neither gets to see the true gap. For now, suppose we know the prior and the noise model exactly. That lets us calculate the risk of each rule without a calibration sample.

<!-- prior-figure -->

Randomly setting aside 10% of tasks removes 10% of the errors on average. It leaves the shape of the error curve unchanged. Why does the blue curve fall so much faster?

### How can 10% become 99.5%?

Take the right end of the blue curve at a 10% budget. With 1,000 scores, we defer when the sample means are within **0.178 points** of each other. Now go back to the pair whose true means differ by only 0.01. If we graded that same pair over and over, we would defer about **99.5%** of the time.

This is the [geometry question](#section-04) again. The budget applies **on average over tasks**. It lets us concentrate reviews on a small group. If we had to stay below 10% for every pair of means, we couldn’t do this.

To make a wrong pick now, the worse arm has to *win by more than the cutoff*. As we collect more scores, that cutoff stays close to 0.178 while the noise in the difference shrinks like $2/\sqrt{T}$. With Gaussian noise, the chance of crossing a fixed margin in the wrong direction falls exponentially.

For any fixed positive abstention budget, the average error can fall **exponentially** with $T$ in this model. If we fix one pair of arms with a positive gap, even a forced choice already has exponential decay. In the paper’s [two-arm comparison](https://arxiv.org/html/2606.29203v1#S3.SS3), a uniform cap on abstention leaves the leading exponent unchanged.

### What the prior buys us

With many arms, the authors use [Posterior Gap Weighted Sampling with Abstention (PGWS)](https://arxiv.org/html/2606.29203v1#S2.SS1). The method keeps sampling every arm but gives more attention to the leader and its closest rivals. At the end it compares the leader’s margin with the uncertainty in that margin. For a 10% budget, it abstains on the weakest tenth of the evidence under the prior and the sampling rule.

How much does the prior matter? Write $\kappa_\nu$ for the density of the gap between the best two means at zero. For small $h$, the chance of a gap below $h$ is about $\kappa_\nu h$. More near ties make the problem harder.

In the paper’s model, the arm means have independent Gaussian priors with a common variance, and the scores have independent Gaussian noise of variance one. Write $E_T^\star(\beta)$ for the lowest possible error at budget $\beta$. For a fixed number of arms, the authors find

$$
-\log E_T^\star(\beta) \;\sim\; \frac{\beta^2 T}{8\kappa_\nu^2}.
$$

The [order of limits](https://arxiv.org/html/2606.29203v1#S3.SS1) matters. First let $T$ grow, then let $\beta$ shrink. PGWS matches this leading rate. [Figure 7A](#near-ties) uses a direct two-arm calculation at finite budgets.

### Which part of this is PAC?

Look at the blue curve with 10% review and 1,000 scores per task. The Gaussian model predicts **2.60 wrong picks per 100,000 tasks**. Suppose we want to promise at most three, even if we got the prior wrong. Could we do that with 95% confidence after checking only 100 past tasks?

What counts as one example in [Equation (4)](#eq-4)? Take one task, run the sampling rule for $T$ scores, and call the record of arms and scores $X$. The label $Y=a^\star$ is the arm with the higher **true** mean. Our prediction $\tilde f(X)$ is the arm with the higher **sample** mean.

Let $G_T$ be the absolute gap between the sample means. Keep the prediction when $G_T>c$. Otherwise we abstain and let the reference decide. This is [Equation (5)](#eq-5) with $U=-G_T$ and $u=-c$. Suppose for now that the reference always returns $Y$. Then the only way to lose is to keep a wrong prediction. Substituting into [Equation (6)](#eq-6) gives

$$
\begin{aligned}
R_T(c)&=\Pr\{\tilde f(X)\ne Y,\ G_T>c\}\\
      &=E_T(c).
\end{aligned}
$$

This is the undetected error in [Equation (11)](#eq-11) for cutoff $c$. **Each point on the blue curve gives this inner risk under the assumed prior.** For deployment we need the same probability under the actual mix of tasks, including the noise in fresh scores. The two numbers can differ if the prior is wrong.

For an LLM, a grader may prefer a fluent but wrong answer. To recover our [original loss](#eq-6), we have to check whether the slow model was right and the proposed answer was wrong. A large gap alone cannot tell us that.

Fix the scorer, the sampling rule and $T$. Draw $n$ independent tasks from the deployment population and use their records and labels $D=\{(X_j,Y_j)\}_{j=1}^n$ to choose $\hat c_D$. Freeze that cutoff for all future tasks. The [PAC Reasoning](https://arxiv.org/html/2510.09133v4#S2.SS1) guarantee in [Equation (4)](#eq-4) now reads

$$
\Pr\nolimits_D\{R_T(\hat c_D)\leq\varepsilon\}\geq 1-\alpha.
$$

Imagine repeating the whole calibration 100 times. We want at least 95 of those runs **on average** to give us a rule whose long-run error is at most three in 100,000. A thousand scores on one question still give us just one question for calibration.

For the next calculation, suppose we know the true winner on each past task. Let the prior suggest a single cutoff **before** we see those tasks. Count a loss each time the rule chooses the wrong arm without deferring. We can now apply the [same binomial check as in Figure 3](#false-approval).

<!-- prior-pac-figure -->

Use the proposed cutoff if the upper bound passes. Otherwise, send every task to the reference, which has zero loss relative to itself. Even a poor prior can only get us to adopt an unsafe cutoff if it passes the check by mistake. That happens in at most 5% of calibration runs.

There is a price. Even if the Gaussian model is exactly right, at $n=100{,}000$ we would see zero wrong picks in only about **7.4%** of calibration samples. At this sample size, a single error fails the check for three in 100,000. Most of the time we would send everything for review. Our error guarantee would hold and the 10% review budget would be gone.

### What if the review budget is the promise?

Huang, Hou and Tan ask how few wrong picks we can make with a fixed review budget. To compare the two problems, fix $T$ and the sampling rule, and vary only the cutoff. Write $A_T(c)=\Pr\{G_T\leq c\}$ for the review rate and $E_T(c)$ for the chance of a wrong pick without review.

**BAI with a known prior.** We know how tasks are distributed, so we can choose a single cutoff $c$ before any scores arrive.

$$
\begin{aligned}
\min_{c}\quad & E_T(c)\\
\text{s.t.}\quad & A_T(c)\leq\beta.
\end{aligned}
$$

**PAC BAI with an unknown prior.** We now choose a rule $\hat c$ that maps a calibration sample $D$ to a cutoff $\hat c_D$. One PAC version of the problem is

$$
\begin{aligned}
\min_{\hat c}\quad & \mathbb{E}_D\bigl[E_T(\hat c_D)\bigr]\\
\text{s.t.}\quad & \Pr\nolimits_D\{A_T(\hat c_D)\leq\beta\}\geq 1-\alpha.
\end{aligned}
$$

The objective averages wrong picks across calibration runs. The constraint must hold for every allowed task distribution. It is [Equation (4)](#eq-4) with a loss of one for **every abstention** and a tolerance of $\beta$. With $\beta=10\%$ and $\alpha=5\%$, at most 5% of calibration runs may give us a rule that sends more than 10% of future tasks for review.

Remember the [99 trips to the station](#timetable)? Take 99 independent tasks from the same population and sort their observed gaps from smallest to largest. Suppose the gaps have a continuous distribution. Using the tenth gap as the cutoff gives 10% review on average, yet **46.4%** of calibration samples would put us over budget. Using the fifth gap brings that chance down to **2.5%**. We can do this without ever learning which arm was better.

For continuous gaps we can do this within the family of rules that use a fixed rank. On any calibration sample, raising the rank can only turn recommendations into abstentions. No new wrong pick can appear. So we choose the largest rank $k$ for which

$$
\Pr\{\mathrm{Binomial}(n,\beta)<k\}\leq\alpha.
$$

Why this tail? The $k$th gap exceeds the population’s $\beta$ quantile exactly when fewer than $k$ calibration gaps fall at or below it. With 99 tasks and a 10% budget, the sixth gap misses the budget 6.1% of the time. The fifth is the largest rank that passes at 95% confidence. This choice needs no winner labels. It gives us no numerical upper bound on wrong picks.

### Can we promise both?

Suppose the fifth gap is too small to rule out frequent mistakes. Raising the cutoff helps with errors but puts the review budget at risk. We need **one cutoff** that meets both limits in the same calibration run. For the ideal reference, the joint target is

$$
\Pr_D\!\left\{
\begin{aligned}
E_T(\hat c_D)&\leq\varepsilon,\\
A_T(\hat c_D)&\leq\beta
\end{aligned}
\right\}\geq 1-\alpha.
$$

For example, choose a candidate on one sample and check it on fresh labeled tasks. Count wrong picks and abstentions separately, using all the tasks as the denominator each time. Require a 97.5% upper bound for each rate to pass its own limit. By the union bound, the chance of approving a rule that breaks either limit is at most 5%.

That check can return **no certified rule**. It controls false approval. To guarantee the joint target above for a procedure that always returns a rule, we also need a way to meet both limits when the check fails. Sending everything for review costs 100% of tasks. If no cutoff meets both limits at this $T$, more calibration data cannot fix that. We may need more scores per task, and those scores count toward the cost of reasoning.

## Beyond two models

What counts as a mistake when a system can call several models or bring in a person? Two applications give different answers.

### Which models should get a vote?

[Risk-Aware Calibrated Efficient Routing (RACER)](https://proceedings.mlr.press/v306/hao26c.html) uses a router’s scores to select a set of candidate models. It can also abstain.

Imagine listing every model that would answer a question correctly. If all would fail, we count abstaining as a valid choice. RACER controls the chance that the selected set misses every valid choice, averaged over the calibration data and a new question. Even when the set includes a correct model, the others can outvote it.

### When should a person step in?

In [HyPAC](https://arxiv.org/abs/2602.02550v1), we use a hybrid labeling system with a PAC guarantee on annotation error. Two thresholds divide the work among a fast model, a reasoning model, and a person. We compare the results with human reference labels and include the cost of human work.

On MATH-500, we used Qwen3-4B models, a score based on logits, and $\varepsilon=\alpha=5\%$. The average labeling error was 4.00%. Under the paper’s pricing assumptions, we saved 78.51% of the cost of labeling everything by hand. We’d need a separate timing study to say how much faster the work got done.

### What did the prediction buy us?

The dispatcher could send every shuttle out hours early. We could call the slow model every time. Either choice makes it easy to meet a risk limit at a high cost.

A useful prediction tells us where we can afford to save time. A statistical guarantee tells us how often the evidence might lead us to take too much risk. Offline, we choose one timetable for the year. Online, we might revise it after every trip. If we want to act the moment the evidence looks good enough, the guarantee has to cover that choice of time too.

The best-arm example adds one more question. If we can afford a second opinion on one case in ten, how well can we spot the cases where it will help? A grader’s closest calls and a model’s most costly mistakes may be different questions.

So when a system reports a speedup, I want to know what it stopped doing, which mistakes that could hide, and how it learned enough about those mistakes to justify stopping.

## References

1. Angelopoulos and Bates, [A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification](https://arxiv.org/abs/2107.07511). Sections 1 and 3.2, Figure 11.
2. Bates et al., [Distribution-Free, Risk-Controlling Prediction Sets](https://arxiv.org/abs/2101.02703). Section 2 and Appendix B.
3. Zeng et al., [PAC Reasoning: Controlling the Performance Loss for Efficient Reasoning](https://arxiv.org/abs/2510.09133v4). Definition 2.1, Theorem 3.2, and Tables 1, 6, 7, and 16. [Compare the uncertainty scores](https://zenghao-stat.github.io/pages/pac_reasoning/).
4. Huang et al., [Conditional Performance Guarantee for Large Reasoning Models](https://arxiv.org/abs/2601.22790v1). Equation (3), Table 1, and Appendix F.3.
5. Zeng and Jing, [A note on conditional PAC-efficient reasoning in large language model routing](https://arxiv.org/abs/2512.03057v3). Proposition 1 and Sections 4–5.
6. Yu et al., [Anytime Safe PAC Efficient Reasoning](https://proceedings.mlr.press/v306/yu26bm.html). Sections 3–5, Figure 1, and Appendices B–C. [Try the routing threshold](https://zenghao-stat.github.io/pages/bpac/).
7. Huang, Hou, and Tan, [Bayesian Best-Arm Identification with Abstention: A Polynomial-to-Exponential Phase Transition](https://arxiv.org/abs/2606.29203). Algorithm 1, Corollary 3.2, and Theorems 3.3–3.4.
8. Hao et al., [RACER: Risk-Aware Calibrated Efficient Routing for Large Language Models](https://proceedings.mlr.press/v306/hao26c.html). Equation (5) and Theorem 4.3.
9. Zeng et al., [HyPAC: Cost-Efficient LLMs-Human Hybrid Annotation with PAC Error Guarantees](https://arxiv.org/abs/2602.02550v1). Table 1.
